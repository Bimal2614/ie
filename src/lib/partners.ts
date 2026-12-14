import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { and, count, desc, eq, gt, inArray, isNull, ne, not, or, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  auditLog,
  coupons,
  mockTestResults,
  partnerCoupons,
  partnerPayments,
  partners,
  userResponses,
  users,
  type Coupon,
  type Partner,
} from "@/db/schema";
import { isUniqueViolation } from "@/lib/db-errors";
import {
  LIKE_ESCAPE,
  likeTerm,
  limitOffset,
  toPage,
  type Page,
  type PageRequest,
} from "@/lib/pagination";
import { requirePartner, type PartnerUser } from "@/lib/dal";
import { isReferralId } from "@/lib/partner-referral";
import type { CouponRate, PartnerRate } from "@/lib/partner-pricing";
import { revenueByPartner } from "@/lib/payments/transactions";
import { effectivePlan, toPlanKey, type PlanKey } from "@/lib/plans";
import {
  studentProgress,
  studentTotals,
  type StudentProgress,
  type StudentTotals,
} from "@/lib/student-progress";
import { hashPassword } from "@/lib/security/password";
import { destroyAllSessions } from "@/lib/session";
import { env } from "@/lib/env";

/**
 * Partners — the institutions we have onboarded, and the students they enrol.
 *
 * EVERY READ IN THIS FILE IS SCOPED BY `partnerId`, and that id comes from the
 * session (`requirePartner`), never from an argument a page passed down. A
 * function here that trusted its caller for the scope would be one crafted POST
 * away from showing one class another class's students, so the two functions a
 * partner screen actually calls — `partnerStudents` and `partnerStudentDetail` —
 * take the id and then re-check that the row they found belongs to it.
 *
 * `referringPartner` is the one deliberate exception, and it is marked as such
 * where it is defined: it takes an id off a public URL. It is allowed to
 * because it reads nothing belonging to anybody — a trading name and whether
 * the class is active — and answers the only question a signup can ask.
 *
 * The panel is a handful of screens over at most a few hundred students, so
 * everything here is a live query against the indexes in src/db/schema.ts.
 * There is no snapshot table and no cache: a class that has just enrolled a
 * student expects to see them, and a stale count is worse than a fast one.
 */


/* ------------------------------------------------------------------ *
 * The signed-in partner
 * ------------------------------------------------------------------ */

export type PartnerContext = {
  user: PartnerUser;
  partner: Partner;
  /** The coupons this class can apply right now, biggest rupee saving first. */
  coupons: CouponRate[];
};

/**
 * A coupon as a usable rate, or nothing.
 *
 * ONE PLACE DECIDES WHETHER A DEAL IS LIVE. A coupon that has been deactivated
 * or has run past its end date is not a smaller price, it is no price at all —
 * and if the panel and the checkout answered that question separately, a class
 * would eventually be quoted one number and charged another.
 */
export function rateOf(coupon: Coupon | null | undefined, now: Date = new Date()): PartnerRate {
  if (!coupon || coupon.status !== "active") return null;
  if (coupon.endsAt && coupon.endsAt <= now) return null;
  return {
    id: coupon.id,
    code: coupon.code,
    plan: coupon.plan,
    amountCents: { INR: coupon.amountInrCents, USD: coupon.amountUsdCents },
    endsAt: coupon.endsAt,
  };
}

/**
 * The live coupons each of these classes holds, keyed by partner id. A class
 * with none is simply absent from the map.
 */
export async function liveCouponsFor(
  partnerIds: string[],
  now: Date = new Date(),
): Promise<Map<string, CouponRate[]>> {
  const out = new Map<string, CouponRate[]>();
  if (partnerIds.length === 0) return out;

  const rows = await db
    .select({ partnerId: partnerCoupons.partnerId, coupon: coupons })
    .from(partnerCoupons)
    .innerJoin(coupons, eq(coupons.id, partnerCoupons.couponId))
    .where(inArray(partnerCoupons.partnerId, partnerIds))
    .orderBy(desc(coupons.amountInrCents), coupons.code);

  for (const { partnerId, coupon } of rows) {
    const rate = rateOf(coupon, now);
    if (!rate) continue;
    const list = out.get(partnerId);
    if (list) list.push(rate);
    else out.set(partnerId, [rate]);
  }
  return out;
}

/**
 * The institution behind the current session, and the coupons it can apply.
 *
 * A SUSPENDED PARTNER IS NOT LOCKED OUT, it is made read-only — see
 * `assertActive` below. Signing them out entirely would take away the roster
 * and results of students who have already been paid for, which is not what
 * ending a commercial relationship should cost the students.
 *
 * `cache()`d for the render pass, exactly as `getCurrentUser` is, so a layout,
 * a page and a component asking for it cost one query between them — and all
 * three see the same prices.
 */
export const partnerContext = cache(async (): Promise<PartnerContext> => {
  const user = await requirePartner();
  const [[partner], couponsBy] = await Promise.all([
    db.select().from(partners).where(eq(partners.id, user.partnerId)).limit(1),
    liveCouponsFor([user.partnerId]),
  ]);

  // `users.partner_id` is SET NULL on delete, so a login can in principle
  // outlive its institution. There is nothing to show it: sign it out.
  if (!partner) redirect("/logout");

  return { user, partner, coupons: couponsBy.get(partner.id) ?? [] };
});

export class PartnerSuspendedError extends Error {
  constructor() {
    super("This account is suspended.");
    this.name = "PartnerSuspendedError";
  }
}

/** Guard every WRITE a partner makes. Reads stay open while suspended. */
export function assertActive(partner: Partner): void {
  if (partner.status !== "active") throw new PartnerSuspendedError();
}

/* ------------------------------------------------------------------ *
 * The roster
 * ------------------------------------------------------------------ */

export type PartnerStudentPayment = {
  status: "created" | "paid" | "failed";
  plan: PlanKey;
  amountCents: number;
  currency: string;
  createdAt: Date;
};

export type PartnerStudent = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  targetModule: "academic" | "general";
  targetBand: string | null;
  /**
   * What the account is entitled to RIGHT NOW — the expiry is already applied,
   * so a lapsed student reads as "free" here in the window before the nightly
   * sweep rewrites the column, exactly as they do at every gate in the app.
   */
  plan: PlanKey;
  planExpiresAt: Date | null;
  joinedAt: Date;
  lastLoginAt: Date | null;
  /** Locked out (`users.deactivated_at`) — the admin roster offers Enable/Disable on it. */
  deactivatedAt: Date | null;

  /** Practice activity, so a roster row shows progress without a click. */
  attempts: number;
  avgBand: number | null;
  mocks: number;
  bestMockBand: number | null;
  lastActiveAt: Date | null;

  /** The most recent payment this class started for them, paid or not. */
  payment: PartnerStudentPayment | null;
  /**
   * The most recent SETTLED payment, so the roster can offer its receipt —
   * separate from `payment` above on purpose. The latest attempt is often an
   * abandoned or failed one, and there is no receipt for money we did not take.
   */
  receiptPaymentId: string | null;
};

const studentColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  phone: users.phone,
  targetModule: users.targetModule,
  targetBand: users.targetBand,
  plan: users.plan,
  planExpiresAt: users.planExpiresAt,
  createdAt: users.createdAt,
  lastLoginAt: users.lastLoginAt,
  deactivatedAt: users.deactivatedAt,
};

/**
 * Practice, mock and payment aggregates for a set of students, in three
 * grouped queries.
 *
 * NOT one query per student. A roster of 200 rendered that way is 600 round
 * trips for a screen meant to load in one; grouped over the roster's ids it is
 * three, each served by an index that already exists —
 * `user_responses_user_created_idx`, `mock_results_user_idx` and
 * `partner_payments_student_idx`.
 */
async function activityFor(ids: string[]) {
  const [practice, mocks, payments] = await Promise.all([
    db
      .select({
        userId: userResponses.userId,
        attempts: sql<number>`count(distinct ${userResponses.attemptId})::int`,
        avgBand: sql<number | null>`avg(${userResponses.band})::float`,
        lastAt: sql<Date | null>`max(${userResponses.createdAt})`,
      })
      .from(userResponses)
      .where(inArray(userResponses.userId, ids))
      .groupBy(userResponses.userId),
    db
      .select({
        userId: mockTestResults.userId,
        taken: sql<number>`count(*)::int`,
        best: sql<number | null>`max(${mockTestResults.overallBand})::float`,
      })
      .from(mockTestResults)
      .where(inArray(mockTestResults.userId, ids))
      .groupBy(mockTestResults.userId),
    // Newest first, so the first row seen for a student is their latest attempt
    // to pay. A student has one row per term bought, so taking the head in JS
    // is cheaper than a window function and reads as what it is.
    db
      .select({
        id: partnerPayments.id,
        studentUserId: partnerPayments.studentUserId,
        status: partnerPayments.status,
        plan: partnerPayments.plan,
        amountCents: partnerPayments.amountCents,
        currency: partnerPayments.currency,
        createdAt: partnerPayments.createdAt,
      })
      .from(partnerPayments)
      .where(inArray(partnerPayments.studentUserId, ids))
      .orderBy(desc(partnerPayments.createdAt)),
  ]);

  const latestPayment = new Map<string, PartnerStudentPayment>();
  // The newest SETTLED one, which is a different row from the newest one: a
  // class that opened a checkout and closed it has a `created` row on top, and
  // that row has no receipt. Same single pass, so it costs nothing.
  const latestPaidId = new Map<string, string>();
  for (const p of payments) {
    if (!p.studentUserId) continue;
    if (!latestPayment.has(p.studentUserId)) {
      latestPayment.set(p.studentUserId, {
        status: p.status,
        plan: toPlanKey(p.plan),
        amountCents: p.amountCents,
        currency: p.currency,
        createdAt: p.createdAt,
      });
    }
    if (p.status === "paid" && !latestPaidId.has(p.studentUserId)) {
      latestPaidId.set(p.studentUserId, p.id);
    }
  }

  return {
    practice: new Map(practice.map((r) => [r.userId, r])),
    mocks: new Map(mocks.map((r) => [r.userId, r])),
    latestPayment,
    latestPaidId,
  };
}

/* ------------------------------------------------------------------ *
 * Searching, filtering and sorting the roster
 *
 * ALL THREE HAPPEN IN POSTGRES, not in the browser. A class grows by a batch a
 * month — 40 students today is 600 in five years — so a screen that fetched the
 * roster and filtered it client-side would, at exactly the size where search
 * starts to matter, be searching only the rows that happened to fit.
 * ------------------------------------------------------------------ */

/**
 * What a roster may be ordered by: columns ON `users`, and only those.
 *
 * Attempts, average band and last-active are deliberately absent. They come
 * from `user_responses` and are computed per PAGE, so ordering by one would
 * mean aggregating every student in the class on every keystroke just to learn
 * who belongs on page 1. The panel offers them as figures, not as sorts.
 */
export const STUDENT_SORTS = ["joined", "name", "lastSeen", "expires"] as const;
export type StudentSort = (typeof STUDENT_SORTS)[number];

export const STUDENT_FILTERS = ["all", "unpaid", "active", "never"] as const;
export type StudentFilter = (typeof STUDENT_FILTERS)[number];

export type StudentPageRequest = PageRequest<StudentSort, StudentFilter>;

/** What `parsePageRequest` clamps a roster URL against. */
export const STUDENT_LIST_DEFAULTS = {
  sorts: STUDENT_SORTS,
  defaultSort: "joined" as StudentSort,
  defaultDir: "desc" as const,
  filters: STUDENT_FILTERS,
  defaultFilter: "all" as StudentFilter,
};

/** Looked up by key, never built from the wire. */
const STUDENT_ORDER = {
  joined: users.createdAt,
  name: users.name,
  lastSeen: users.lastLoginAt,
  expires: users.planExpiresAt,
};

/**
 * "Entitled right now", in SQL — the same rule `effectivePlan` applies in TS.
 *
 * The unpaid tab is the exact NOT of this rather than a predicate of its own,
 * so the two tabs partition the roster. Written separately they drift, and a
 * student then goes missing from both.
 */
export function onAPlan(now: Date) {
  return and(
    ne(users.plan, "free"),
    or(isNull(users.planExpiresAt), gt(users.planExpiresAt, now)),
  )!;
}

function studentWhere(partnerId: string, req: StudentPageRequest, now: Date) {
  const clauses = [
    eq(users.partnerId, partnerId),
    // `role` as well as `partner_id`: the class's own login carries the same
    // partner id, and listing it as one of its own students is how a roster
    // ends up with a "student" who has never practised anything.
    eq(users.role, "user"),
  ];

  if (req.q) {
    const term = likeTerm(req.q);
    clauses.push(
      or(
        sql`${users.name} ilike ${term} escape ${LIKE_ESCAPE}`,
        sql`${users.email} ilike ${term} escape ${LIKE_ESCAPE}`,
      )!,
    );
  }

  if (req.filter === "active") clauses.push(onAPlan(now));
  if (req.filter === "unpaid") clauses.push(not(onAPlan(now)));
  if (req.filter === "never") clauses.push(isNull(users.lastLoginAt));

  return and(...clauses)!;
}

/**
 * NULLS LAST in both directions, and a tiebreak on id.
 *
 * "Never signed in" and "never lapses" are absences: sorted to the top of a
 * list about recency they read as an error. The id tiebreak is the one that
 * matters for correctness — a batch enrolled together shares a timestamp to the
 * second, and with no stable second key Postgres may order those rows
 * differently between two queries, which repeats a student on page 2 and drops
 * another one entirely.
 */
function studentOrder(req: StudentPageRequest) {
  const col = STUDENT_ORDER[req.sort];
  return req.dir === "asc"
    ? sql`${col} asc nulls last, ${users.id} asc`
    : sql`${col} desc nulls last, ${users.id} asc`;
}

/** One page of a class's students, with the total the pager needs. */
export async function partnerStudents(
  partnerId: string,
  req: StudentPageRequest,
  now: Date = new Date(),
): Promise<Page<PartnerStudent>> {
  const where = studentWhere(partnerId, req, now);
  const { limit, offset } = limitOffset(req);

  const [rows, totals] = await Promise.all([
    db
      .select(studentColumns)
      .from(users)
      .where(where)
      .orderBy(studentOrder(req))
      .limit(limit)
      .offset(offset),
    // The count runs against the SAME predicate, so "812 students" always
    // describes the list being shown rather than the table behind it.
    db.select({ total: count() }).from(users).where(where),
  ]);

  const total = totals[0]?.total ?? 0;
  if (rows.length === 0) return toPage<PartnerStudent>([], total, req);

  const { practice, mocks, latestPayment, latestPaidId } = await activityFor(rows.map((r) => r.id));

  const mapped = rows.map((u) => {
    const p = practice.get(u.id);
    const m = mocks.get(u.id);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      targetModule: u.targetModule,
      targetBand: u.targetBand,
      plan: effectivePlan(toPlanKey(u.plan), u.planExpiresAt, now),
      planExpiresAt: u.planExpiresAt,
      joinedAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
      deactivatedAt: u.deactivatedAt,
      attempts: p?.attempts ?? 0,
      avgBand: p?.avgBand ?? null,
      mocks: m?.taken ?? 0,
      bestMockBand: m?.best ?? null,
      lastActiveAt: p?.lastAt ?? null,
      payment: latestPayment.get(u.id) ?? null,
      receiptPaymentId: latestPaidId.get(u.id) ?? null,
    };
  });

  return toPage(mapped, total, req);
}

/* ------------------------------------------------------------------ *
 * The overview
 * ------------------------------------------------------------------ */

export type PartnerOverview = {
  students: number;
  /** On a paid tier right now. */
  paid: number;
  /** Enrolled but not on a plan — the panel's call to action. */
  awaitingPayment: number;
  /** Paid, but lapsing within a fortnight. */
  expiringSoon: number;
  /** Never signed in — the credentials never reached the student. */
  neverSignedIn: number;
};

const FORTNIGHT_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * The class's headline numbers, in ONE query over `users`.
 *
 * SEPARATE FROM THE ROSTER, now that the roster is a page. Tiles derived from
 * the loaded rows would say "50 students" to a class of 600 — the one thing a
 * summary must never do.
 *
 * Every figure here is a fact about the users table, so this is a single
 * aggregate with no joins. Engagement — attempts, average band, who practised
 * this week — is deliberately NOT here: each would need `user_responses`, and
 * the table already shows them per student on the page you are looking at.
 */
export async function partnerOverview(
  partnerId: string,
  now: Date = new Date(),
): Promise<PartnerOverview> {
  // ISO strings with an explicit cast, never a Date: a Date interpolated into a
  // raw `sql` fragment reaches postgres-js with no type and it refuses to
  // serialise it, at runtime, from a query that compiles perfectly.
  const nowIso = now.toISOString();
  const soonIso = new Date(now.getTime() + FORTNIGHT_MS).toISOString();

  const [row] = await db
    .select({
      students: count(),
      paid: sql<number>`count(*) filter (
        where ${users.plan} <> 'free'
          and (${users.planExpiresAt} is null or ${users.planExpiresAt} > ${nowIso}::timestamptz)
      )::int`,
      expiringSoon: sql<number>`count(*) filter (
        where ${users.plan} <> 'free'
          and ${users.planExpiresAt} > ${nowIso}::timestamptz
          and ${users.planExpiresAt} <= ${soonIso}::timestamptz
      )::int`,
      neverSignedIn: sql<number>`count(*) filter (where ${users.lastLoginAt} is null)::int`,
    })
    .from(users)
    .where(and(eq(users.partnerId, partnerId), eq(users.role, "user")));

  const students = row?.students ?? 0;
  const paid = row?.paid ?? 0;

  return {
    students,
    paid,
    // Derived, not counted again: "not on a plan" is the complement of "on
    // one", and two counts that could disagree is one too many.
    awaitingPayment: students - paid,
    expiringSoon: row?.expiringSoon ?? 0,
    neverSignedIn: row?.neverSignedIn ?? 0,
  };
}

/* ------------------------------------------------------------------ *
 * One student
 * ------------------------------------------------------------------ */

/* The practice record itself lives in src/lib/student-progress.ts, which the
   admin console reads too — re-exported here so a partner-panel caller still
   has one import. */
export type { SectionProgress, StudentProgress, StudentTotals } from "@/lib/student-progress";

export type StudentPaymentRow = {
  id: string;
  status: "created" | "paid" | "failed";
  plan: PlanKey;
  amountCents: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  paidAt: Date | null;
  createdAt: Date;
};

export type PartnerStudentDetail = {
  student: PartnerStudent;
  totals: StudentTotals;
  progress: StudentProgress;
  payments: StudentPaymentRow[];
};

/**
 * One student's record, or null when they are not this partner's to see.
 *
 * THE NULL IS THE ACCESS CHECK. The student id arrives from a URL, so the
 * `partner_id` predicate below is what stops /partner/students/<somebody
 * else's uuid> from being a working page. The caller renders a 404 rather than
 * an error, so a partner cannot even learn which ids exist.
 */
export async function partnerStudentDetail(
  partnerId: string,
  studentId: string,
  now: Date = new Date(),
): Promise<PartnerStudentDetail | null> {
  const [row] = await db
    .select(studentColumns)
    .from(users)
    .where(and(eq(users.id, studentId), eq(users.partnerId, partnerId), eq(users.role, "user")))
    .limit(1);
  if (!row) return null;

  const [activity, totals, progress, payments] = await Promise.all([
    activityFor([row.id]),
    studentTotals(studentId),
    studentProgress(studentId, now),
    db
      .select({
        id: partnerPayments.id,
        status: partnerPayments.status,
        plan: partnerPayments.plan,
        amountCents: partnerPayments.amountCents,
        currency: partnerPayments.currency,
        razorpayOrderId: partnerPayments.razorpayOrderId,
        razorpayPaymentId: partnerPayments.razorpayPaymentId,
        paidAt: partnerPayments.paidAt,
        createdAt: partnerPayments.createdAt,
      })
      .from(partnerPayments)
      .where(
        and(eq(partnerPayments.studentUserId, studentId), eq(partnerPayments.partnerId, partnerId)),
      )
      .orderBy(desc(partnerPayments.createdAt))
      // Bounded like every other list here. One row per term bought, so fifty is
      // a decade of a student nobody could actually have — but an unbounded
      // query on a page is a habit worth not having.
      .limit(50),
  ]);

  const p = activity.practice.get(row.id);
  const m = activity.mocks.get(row.id);

  return {
    student: {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      targetModule: row.targetModule,
      targetBand: row.targetBand,
      plan: effectivePlan(toPlanKey(row.plan), row.planExpiresAt, now),
      planExpiresAt: row.planExpiresAt,
      joinedAt: row.createdAt,
      lastLoginAt: row.lastLoginAt,
      deactivatedAt: row.deactivatedAt,
      attempts: p?.attempts ?? 0,
      avgBand: p?.avgBand ?? null,
      mocks: m?.taken ?? 0,
      bestMockBand: m?.best ?? null,
      lastActiveAt: p?.lastAt ?? null,
      payment: activity.latestPayment.get(row.id) ?? null,
      receiptPaymentId: activity.latestPaidId.get(row.id) ?? null,
    },
    totals,
    progress,
    payments: payments.map((r) => ({ ...r, plan: toPlanKey(r.plan) })),
  };
}

/** Who a student's record pages are about — the header every one of them shows. */
export type PartnerStudentSubject = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  targetModule: "academic" | "general";
  targetBand: string | null;
};

/**
 * The student a record page is about, or null when they are not this partner's.
 *
 * THE NULL IS THE ACCESS CHECK, exactly as in `partnerStudentDetail`: the
 * student's practice history, mock sittings and individual answers are all read
 * by user id (src/lib/student-history.ts, src/lib/attempts.ts), so every page
 * that shows them calls this first and answers 404 on null. One query that
 * proves the scope and fetches the header at once, rather than `ownsStudent`
 * followed by a second read of the same row.
 */
export async function partnerStudentSubject(
  partnerId: string,
  studentId: string,
): Promise<PartnerStudentSubject | null> {
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      targetModule: users.targetModule,
      targetBand: users.targetBand,
    })
    .from(users)
    .where(and(eq(users.id, studentId), eq(users.partnerId, partnerId), eq(users.role, "user")))
    .limit(1);
  return row ?? null;
}

/* ------------------------------------------------------------------ *
 * Writes — enrolling, and the credentials that come with it
 * ------------------------------------------------------------------ */

/**
 * The class behind a `?ref=` on the signup page — or null.
 *
 * THE ONE READ HERE THAT IS NOT SESSION-SCOPED (see the file header), because
 * the id comes off a link a stranger may have opened. That is safe for exactly
 * two reasons and they are worth keeping true: it returns only what the link
 * already claimed — a trading name — so it leaks nothing that guessing a uuid
 * did not already require, and it is never used to READ anything. Its answer
 * decides one thing: whether `users.partner_id` is set on the row about to be
 * created.
 *
 * SUSPENDED CLASSES GET NOBODY. A class we have stopped doing business with
 * must not keep collecting students through a link that is already printed on
 * a handout — the account is still created, just not as anyone's student.
 */
export async function referringPartner(
  value: unknown,
): Promise<{ id: string; name: string } | null> {
  if (!isReferralId(value)) return null;
  const [row] = await db
    .select({ id: partners.id, name: partners.name })
    .from(partners)
    .where(and(eq(partners.id, value), eq(partners.status, "active")))
    .limit(1);
  return row ?? null;
}

export type EnrolInput = {
  partnerId: string;
  /** The partner login that pressed the button, for the audit trail. */
  createdByUserId: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  targetModule: "academic" | "general";
  targetBand?: string | null;
};

export type EnrolResult = { ok: true; studentId: string } | { ok: false; error: "email_taken" };

/**
 * Enrol a student under a partner.
 *
 * THE ACCOUNT IS CREATED BEFORE ANY MONEY MOVES, on the free tier, and that
 * order is deliberate. The reverse — take the payment, then create the account —
 * risks money with nothing to attach it to; this way an abandoned checkout
 * leaves a real student the class can pay for later from the roster, which is
 * the state the panel is built to show.
 *
 * NO EMAIL IS SENT AND NOTHING IS VERIFIED. The class types the address and
 * hands the password over in the room; `email_verified` stays false, which
 * nothing in the app gates on (see the note in the signup action).
 */
export async function enrolStudent(input: EnrolInput): Promise<EnrolResult> {
  const passwordHash = await hashPassword(input.password);
  const email = input.email.trim().toLowerCase();

  let studentId: string;
  try {
    const [created] = await db
      .insert(users)
      .values({
        name: input.name,
        email,
        emailNormalized: email,
        phone: input.phone,
        passwordHash,
        role: "user",
        partnerId: input.partnerId,
        targetModule: input.targetModule,
        targetBand: input.targetBand ?? null,
        // A new account like any other. No device check: the class, not the
        // candidate, creates it, so there is no browser to farm grants from.
        aiCredits: env.FREE_AI_CREDITS,
      })
      .returning({ id: users.id });
    studentId = created.id;
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, error: "email_taken" };
    throw err;
  }

  try {
    await db.insert(auditLog).values({
      userId: studentId,
      event: "partner.student.enrolled",
      metadata: { partnerId: input.partnerId, by: input.createdByUserId },
    });
  } catch {
    // The audit trail must never be what fails an enrolment.
  }

  return { ok: true, studentId };
}

/**
 * Set a password for someone in a partner's care — a student who has forgotten
 * theirs, or the class's own login being rotated by an admin.
 *
 * Every session of that account is revoked in the same breath: a password
 * change that leaves the old session usable has not actually taken the account
 * back from whoever knew the old password.
 */
export async function setPasswordFor(userId: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password);
  const now = new Date();
  await db
    .update(users)
    .set({
      passwordHash,
      passwordChangedAt: now,
      failedLoginAttempts: 0,
      lockedUntil: null,
      updatedAt: now,
    })
    .where(eq(users.id, userId));
  await destroyAllSessions(userId);
}

/** True when this user is a student of this partner — the scope check for a write. */
export async function ownsStudent(partnerId: string, studentId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, studentId), eq(users.partnerId, partnerId), eq(users.role, "user")))
    .limit(1);
  return Boolean(row);
}

/* ================================================================== *
 * ADMIN
 *
 * The other side of the panel: our own screens, which are NOT scoped to one
 * institution. Everything below is called only from routes that have already
 * passed `requireAdmin()`; nothing here re-checks it, which is why none of it
 * is exported to a partner screen.
 * ================================================================== */

export type PartnerLogin = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  lastLoginAt: Date | null;
  deactivatedAt: Date | null;
};

export type AdminPartnerRow = Partner & {
  /** The credentials handed over at onboarding. NULL only if one was deleted. */
  login: PartnerLogin | null;
  /** The coupons this class can apply today, already resolved against each
   *  coupon's status and end date. */
  coupons: CouponRate[];
  students: number;
  paidStudents: number;
  /**
   * Kept PER CURRENCY. Adding paise to cents produces a number that is wrong in
   * both, and the mistake is invisible until someone reconciles it against a
   * bank statement.
   */
  revenue: Record<string, number>;
};

export const PARTNER_SORTS = ["onboarded", "name"] as const;
export type PartnerSort = (typeof PARTNER_SORTS)[number];

export const PARTNER_FILTERS = ["all", "active", "suspended"] as const;
export type PartnerFilter = (typeof PARTNER_FILTERS)[number];

export type PartnerPageRequest = PageRequest<PartnerSort, PartnerFilter>;

export const PARTNER_LIST_DEFAULTS = {
  sorts: PARTNER_SORTS,
  defaultSort: "onboarded" as PartnerSort,
  defaultDir: "desc" as const,
  filters: PARTNER_FILTERS,
  defaultFilter: "all" as PartnerFilter,
};

/**
 * One page of partners, with the figures the admin list shows.
 *
 * THE PAGE IS FETCHED FIRST, AND EVERYTHING ELSE IS LOOKED UP FOR ITS IDS.
 * Counting students for every partner in one grouped pass — as this did — put a
 * scan of the WHOLE users table on a screen that shows twenty rows: the cost
 * grew with total signups rather than with the number of partners. Scoped to a
 * page it is three small indexed lookups, and it stays that way at any scale.
 */
export async function listPartnersForAdmin(
  req: PartnerPageRequest,
  now: Date = new Date(),
): Promise<Page<AdminPartnerRow>> {
  const clauses = [];
  if (req.q) {
    clauses.push(sql`${partners.name} ilike ${likeTerm(req.q)} escape ${LIKE_ESCAPE}`);
  }
  if (req.filter !== "all") clauses.push(eq(partners.status, req.filter));
  const where = clauses.length ? and(...clauses) : undefined;

  const col = req.sort === "name" ? partners.name : partners.createdAt;
  const order = req.dir === "asc" ? sql`${col} asc, ${partners.id} asc` : sql`${col} desc, ${partners.id} asc`;
  const { limit, offset } = limitOffset(req);

  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(partners)
      .where(where)
      .orderBy(order)
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(partners).where(where),
  ]);

  const total = totals[0]?.total ?? 0;
  if (rows.length === 0) return toPage<AdminPartnerRow>([], total, req);

  const ids = rows.map((r) => r.id);
  const nowIso = now.toISOString();

  const [logins, counts, revenue, couponsBy] = await Promise.all([
    db
      .select({
        partnerId: users.partnerId,
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        lastLoginAt: users.lastLoginAt,
        deactivatedAt: users.deactivatedAt,
      })
      .from(users)
      .where(and(inArray(users.partnerId, ids), eq(users.role, "partner")))
      .orderBy(users.createdAt),
    db
      .select({
        partnerId: users.partnerId,
        students: count(),
        // The same rule `effectivePlan` applies, in SQL: a paid tier whose
        // window has closed is free, whatever the column still says.
        paid: sql<number>`count(*) filter (
          where ${users.plan} <> 'free'
            and (${users.planExpiresAt} is null or ${users.planExpiresAt} > ${nowIso}::timestamptz)
        )::int`,
      })
      .from(users)
      .where(and(inArray(users.partnerId, ids), eq(users.role, "user")))
      .groupBy(users.partnerId),
    /*
     * What the class has actually paid us, from the ledger rather than from
     * `partner_payments`. The order table would answer this correctly today,
     * but only because its `status = 'paid'` filter reimplements the rule the
     * ledger makes structural — and it cannot see a bank transfer an admin
     * reconciled by hand, which is real income from this same class.
     */
    revenueByPartner(ids),
    liveCouponsFor(ids, now),
  ]);

  const loginBy = new Map<string, PartnerLogin>();
  for (const l of logins) {
    // Oldest first from the query, so the first login seen is the original one.
    if (!l.partnerId || loginBy.has(l.partnerId)) continue;
    loginBy.set(l.partnerId, l);
  }
  const countBy = new Map(counts.filter((c) => c.partnerId).map((c) => [c.partnerId!, c]));
  const revenueBy = revenue;

  const mapped = rows.map((partner) => ({
    ...partner,
    login: loginBy.get(partner.id) ?? null,
    coupons: couponsBy.get(partner.id) ?? [],
    students: countBy.get(partner.id)?.students ?? 0,
    paidStudents: countBy.get(partner.id)?.paid ?? 0,
    revenue: revenueBy.get(partner.id) ?? {},
  }));

  return toPage(mapped, total, req);
}

/** One partner, for the admin detail screen. Null when there is no such row. */
/**
 * One partner, for the admin detail screen.
 *
 * Takes the roster's own page request, so the students table there pages,
 * searches and sorts exactly as it does in the partner's own panel — same
 * query, same clamps, one place to fix.
 */
export async function partnerForAdmin(
  partnerId: string,
  req: StudentPageRequest,
  now: Date = new Date(),
) {
  const [partner] = await db.select().from(partners).where(eq(partners.id, partnerId)).limit(1);
  if (!partner) return null;

  const [students, overview, logins, payments, revenue] = await Promise.all([
    partnerStudents(partnerId, req, now),
    partnerOverview(partnerId, now),
    partnerLogins(partnerId),
    db
      .select({
        id: partnerPayments.id,
        status: partnerPayments.status,
        plan: partnerPayments.plan,
        amountCents: partnerPayments.amountCents,
        currency: partnerPayments.currency,
        razorpayOrderId: partnerPayments.razorpayOrderId,
        razorpayPaymentId: partnerPayments.razorpayPaymentId,
        paidAt: partnerPayments.paidAt,
        createdAt: partnerPayments.createdAt,
        studentUserId: partnerPayments.studentUserId,
        studentName: users.name,
      })
      .from(partnerPayments)
      .leftJoin(users, eq(users.id, partnerPayments.studentUserId))
      .where(eq(partnerPayments.partnerId, partnerId))
      .orderBy(desc(partnerPayments.createdAt))
      .limit(20),
    /*
     * The SAME read the admin list uses, and the reason this screen no longer
     * adds up the payments below it: that list is capped at twenty rows, so
     * summing it reported a class's lifetime income as whatever its last twenty
     * orders happened to come to — a number that shrank as the class grew, and
     * disagreed with /admin/partners on the very same class.
     */
    revenueByPartner([partnerId]),
  ]);

  return {
    partner,
    logins,
    students,
    overview,
    /** Lifetime, from the ledger. Per currency — never flattened to one number. */
    revenue: revenue.get(partnerId) ?? {},
    // The twenty most recent. The full history lives on /admin/payments, which
    // pages properly; this is the "what happened lately" panel.
    payments: payments.map((r) => ({ ...r, plan: toPlanKey(r.plan) })),
  };
}
/** The partner login rows for an institution, oldest first. */
export async function partnerLogins(partnerId: string): Promise<PartnerLogin[]> {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      lastLoginAt: users.lastLoginAt,
      deactivatedAt: users.deactivatedAt,
    })
    .from(users)
    .where(and(eq(users.partnerId, partnerId), eq(users.role, "partner")))
    .orderBy(users.createdAt);
}

export type CreatePartnerInput = {
  name: string;
  location?: string | null;
  website?: string | null;
  /** Who the credentials belong to — "ILDS Front Desk" is a fine name. */
  loginName: string;
  email: string;
  phone?: string | null;
  password: string;
};

export type CreatePartnerResult =
  | { ok: true; partnerId: string }
  | { ok: false; error: "email_taken" };

/**
 * Onboard an institution: the class, and the one login we hand over with it.
 *
 * BOTH ROWS OR NEITHER. A partner with no login is an institution nobody can
 * sign in as, and it does not show up as missing anywhere — so the
 * duplicate-email failure, which is the likely one, has to take the partner row
 * back out with it rather than leave that behind.
 */
export async function createPartnerWithLogin(
  input: CreatePartnerInput,
): Promise<CreatePartnerResult> {
  const passwordHash = await hashPassword(input.password);
  const email = input.email.trim().toLowerCase();

  try {
    return await db.transaction(async (tx) => {
      const [partner] = await tx
        .insert(partners)
        .values({
          name: input.name,
          location: input.location ?? null,
          website: input.website ?? null,
        })
        .returning({ id: partners.id });

      await tx.insert(users).values({
        name: input.loginName,
        email,
        emailNormalized: email,
        phone: input.phone ?? null,
        passwordHash,
        role: "partner",
        partnerId: partner.id,
      });

      return { ok: true as const, partnerId: partner.id };
    });
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, error: "email_taken" };
    throw err;
  }
}

/** Edit the institution's own details. Its login is changed separately. */
export async function updatePartner(
  partnerId: string,
  patch: { name?: string; location?: string | null; website?: string | null },
): Promise<void> {
  await db
    .update(partners)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(partners.id, partnerId));
}

/**
 * Suspend or restore a partner.
 *
 * Suspending stops new enrolments and new payments; it does NOT touch the
 * students, who keep the access already paid for. See `assertActive`.
 */
export async function setPartnerStatus(
  partnerId: string,
  status: "active" | "suspended",
): Promise<void> {
  await db
    .update(partners)
    .set({ status, updatedAt: new Date() })
    .where(eq(partners.id, partnerId));
}
