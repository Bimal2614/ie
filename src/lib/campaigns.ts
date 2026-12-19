import "server-only";

import { and, asc, count, eq, gt, inArray, isNull, lte, not, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { aiCreditSpends, auditLog, mockTestSessions, userResponses, users } from "@/db/schema";
import { sendEmail } from "@/lib/email/mailer";
import {
  creditsExhaustedEmail,
  missYouEmail,
  type MarketingRecipient,
  type RenderedEmail,
} from "@/lib/email/marketing-templates";
import { isUnsubscribeConfigured, UNSUBSCRIBED_EVENT, unsubscribeUrl } from "@/lib/email/unsubscribe";
import { isEmailConfigured } from "@/lib/env";
import { onAPlan } from "@/lib/partners";

/**
 * Marketing email campaigns, sent by hand from /admin/emails.
 *
 * A CAMPAIGN IS A TEMPLATE AND ITS AUDIENCE, FIXED TOGETHER. The admin picks a
 * campaign, not a template and then a list: "you're out of credits" sent to
 * someone who still has five is a mistake the screen should not be able to make.
 *
 * WHO IS NEVER EMAILED, whatever the campaign (`eligible`):
 *   - anyone a partner class has ever enrolled, referred or invited, or an
 *     admin has put in a class. A class's
 *     student is the class's relationship, not a lead of ours, and that stays
 *     true after a student is detached — so the past events count as well as
 *     the current `partner_id`.
 *   - admins and partner logins (role is not `user`), and disabled accounts.
 *   - anyone who has unsubscribed (src/lib/email/unsubscribe.ts).
 *   - anyone sent the same campaign within its cooldown, so clicking Send twice,
 *     or again next week, does not mail the same person twice.
 *
 * Every send is recorded as an `email.campaign.sent` audit event. That record
 * is what the cooldown reads.
 */

export const CAMPAIGN_IDS = ["credits-exhausted", "miss-you"] as const;
export type CampaignId = (typeof CAMPAIGN_IDS)[number];

export function isCampaignId(value: unknown): value is CampaignId {
  return (CAMPAIGN_IDS as readonly string[]).includes(String(value));
}

export const CAMPAIGN_SENT_EVENT = "email.campaign.sent";

/** Every audit event that means "this account belongs, or belonged, to a class". */
const PARTNER_EVENTS = [
  "partner.student.enrolled",
  "partner.student.referred",
  "partner.student.invited",
  "partner.student.assigned",
  "partner.student.detached",
];

/* ------------------------------------------------------------------ *
 * "We miss you": the window and the practice range
 * ------------------------------------------------------------------ */

/** Quiet for at least this long… */
const INACTIVE_MIN_DAYS = 3;
/**
 * …and no longer than this. Without a ceiling the campaign also reaches
 * accounts dormant for months, where "we miss you" reads oddly and stale
 * addresses bounce, which hurts delivery of every other email we send.
 */
const INACTIVE_MAX_DAYS = 30;
/** Practice sessions: at least one (they started), fewer than five. */
const PRACTICE_MIN = 1;
const PRACTICE_MAX = 4;

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (now: Date, days: number) => new Date(now.getTime() - days * DAY_MS).toISOString();

/**
 * Practice sessions: section-practice submits plus mock sittings started.
 * One submit of a set is one session however many questions it held, the same
 * unit the admin student page counts as "attempts".
 */
const practiceSessions = sql`(
  (select count(distinct ${userResponses.attemptId}) from ${userResponses} where ${userResponses.userId} = ${users.id})
  + (select count(*) from ${mockTestSessions} where ${mockTestSessions.userId} = ${users.id})
)`;

/**
 * The last time the account did anything: a practice answer, a mock sitting,
 * or a sign-in. GREATEST skips NULLs, so a missing source never hides the
 * others.
 */
const lastActiveAt = sql`greatest(
  ${users.lastLoginAt},
  (select max(${userResponses.createdAt}) from ${userResponses} where ${userResponses.userId} = ${users.id}),
  (select max(greatest(${mockTestSessions.startedAt}, ${mockTestSessions.completedAt})) from ${mockTestSessions} where ${mockTestSessions.userId} = ${users.id})
)`;

/* ------------------------------------------------------------------ *
 * The campaigns
 * ------------------------------------------------------------------ */

export type Campaign = {
  id: CampaignId;
  name: string;
  /** Who it goes to, in words, for the admin screen. */
  audience: string;
  /** Days before the same person may be sent this campaign again. */
  cooldownDays: number;
  /** This campaign's own filter, applied on top of `eligible`. */
  where: (now: Date) => SQL;
  render: (r: MarketingRecipient) => RenderedEmail;
};

export const CAMPAIGNS: readonly Campaign[] = [
  {
    id: "credits-exhausted",
    name: "Out of free AI scores → Upgrade to Premium",
    audience:
      "Free accounts that have spent every free AI score (balance 0 and at least one spent). Accounts that started with 0 and never spent one are left out.",
    cooldownDays: 30,
    where: (now) =>
      and(
        not(onAPlan(now)),
        lte(users.aiCredits, 0),
        // Spent at least one. Accounts from before the free grant, and those
        // whose device had already claimed one, sit at 0 without ever having
        // used a credit, and this email would be telling them something false.
        sql`exists (select 1 from ${aiCreditSpends} where ${aiCreditSpends.userId} = ${users.id})`,
      )!,
    render: creditsExhaustedEmail,
  },
  {
    id: "miss-you",
    name: "We're missing you → Start practising",
    audience: `Accounts with ${PRACTICE_MIN}–${PRACTICE_MAX} practice sessions whose last activity was ${INACTIVE_MIN_DAYS}–${INACTIVE_MAX_DAYS} days ago. Any plan.`,
    cooldownDays: 30,
    where: (now) =>
      and(
        sql`${practiceSessions} between ${PRACTICE_MIN} and ${PRACTICE_MAX}`,
        sql`${lastActiveAt} <= ${daysAgo(now, INACTIVE_MIN_DAYS)}::timestamptz`,
        sql`${lastActiveAt} > ${daysAgo(now, INACTIVE_MAX_DAYS)}::timestamptz`,
      )!,
    render: missYouEmail,
  },
];

export function campaignById(id: CampaignId): Campaign {
  const campaign = CAMPAIGNS.find((c) => c.id === id);
  if (!campaign) throw new Error(`Unknown campaign: ${id}`);
  return campaign;
}

/* ------------------------------------------------------------------ *
 * Audience
 * ------------------------------------------------------------------ */

/** The exclusions every campaign shares. See the file comment. */
function eligible(campaign: Campaign, now: Date): SQL {
  return and(
    eq(users.role, "user"),
    isNull(users.partnerId),
    isNull(users.deactivatedAt),
    sql`not exists (
      select 1 from ${auditLog}
      where ${auditLog.userId} = ${users.id}
        and ${inArray(auditLog.event, [...PARTNER_EVENTS, UNSUBSCRIBED_EVENT])}
    )`,
    sql`not exists (
      select 1 from ${auditLog}
      where ${auditLog.userId} = ${users.id}
        and ${auditLog.event} = ${CAMPAIGN_SENT_EVENT}
        and ${auditLog.metadata}->>'campaign' = ${campaign.id}
        and ${auditLog.createdAt} > ${daysAgo(now, campaign.cooldownDays)}::timestamptz
    )`,
  )!;
}

function audience(campaign: Campaign, now: Date): SQL {
  return and(eligible(campaign, now), campaign.where(now))!;
}

/** How many people Send would reach right now. */
export async function campaignAudienceSize(id: CampaignId, now: Date = new Date()): Promise<number> {
  const [row] = await db.select({ n: count() }).from(users).where(audience(campaignById(id), now));
  return Number(row?.n ?? 0);
}

type Recipient = { id: string; name: string; email: string };

/** The next page of the audience, in id order, after `afterId`. */
async function recipientsAfter(
  campaign: Campaign,
  afterId: string | null,
  limit: number,
  now: Date,
): Promise<Recipient[]> {
  return db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(and(audience(campaign, now), afterId ? gt(users.id, afterId) : undefined))
    .orderBy(asc(users.id))
    .limit(limit);
}

/* ------------------------------------------------------------------ *
 * Sending
 * ------------------------------------------------------------------ */

/** Why this deployment cannot send campaigns, or null when it can. */
export function sendingBlockedReason(): string | null {
  if (!isEmailConfigured()) return "SMTP isn't configured on this deployment, so no email can be sent.";
  if (!isUnsubscribeConfigured()) {
    return "Set EMAIL_UNSUBSCRIBE_SECRET first: marketing email must carry a working unsubscribe link.";
  }
  return null;
}

/**
 * Recipients per call. The admin screen calls `sendCampaignBatch` in a loop, so
 * no single request runs long enough to hit the function's time limit; 20
 * sends at SMTP speed plus the pause fits comfortably inside 60 seconds.
 */
export const CAMPAIGN_BATCH_SIZE = 20;
/** Pause between sends, to stay well inside the SMTP provider's rate limits. */
const THROTTLE_MS = 150;

export type CampaignBatch = {
  sent: number;
  failed: number;
  /** Pass back as `afterId` for the next batch. NULL when the audience is done. */
  nextAfterId: string | null;
};

/**
 * Send one batch. The caller has already checked the admin, SMTP and the
 * unsubscribe secret.
 *
 * The cursor moves past failures too, so an address SMTP rejects is tried once
 * per run rather than forever; it stays in the audience for the next run,
 * because only a successful send writes the record the cooldown reads.
 */
export async function sendCampaignBatch(
  id: CampaignId,
  afterId: string | null,
  adminId: string,
): Promise<CampaignBatch> {
  const campaign = campaignById(id);
  const recipients = await recipientsAfter(campaign, afterId, CAMPAIGN_BATCH_SIZE, new Date());

  let sent = 0;
  let failed = 0;
  for (const [i, r] of recipients.entries()) {
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, THROTTLE_MS));

    const link = unsubscribeUrl(r.id);
    const email = campaign.render({ name: r.name, unsubscribeUrl: link });
    const res = await sendEmail({
      to: r.email,
      ...email,
      headers: { "List-Unsubscribe": `<${link}>` },
    });
    if (!res.ok) {
      failed++;
      continue;
    }
    sent++;
    await db.insert(auditLog).values({
      userId: r.id,
      event: CAMPAIGN_SENT_EVENT,
      metadata: { campaign: campaign.id, by: adminId },
    });
  }

  return {
    sent,
    failed,
    nextAfterId:
      recipients.length === CAMPAIGN_BATCH_SIZE ? recipients[recipients.length - 1].id : null,
  };
}

/** The campaign rendered for the admin's own inbox. Not recorded, no cooldown. */
export async function sendCampaignTest(
  id: CampaignId,
  admin: { id: string; name: string; email: string },
): Promise<boolean> {
  const campaign = campaignById(id);
  const email = campaign.render({ name: admin.name, unsubscribeUrl: unsubscribeUrl(admin.id) });
  const res = await sendEmail({ to: admin.email, ...email, subject: `[Test] ${email.subject}` });
  return res.ok;
}
