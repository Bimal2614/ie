import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminStudentHeader } from "@/components/admin/admin-student-header";
import { StudentClassControl } from "@/components/admin/student-class-control";
import { StudentControls } from "@/components/admin/student-controls";
import { cardClass, StatTile } from "@/components/dashboard/ui";
import { ProgressOverview } from "@/components/student-record/progress-overview";
import { RecordStats } from "@/components/student-record/record-stats";
import { adminClassChoices, adminStudentDetail } from "@/lib/admin";
import { requireAdmin } from "@/lib/dal";
import { formatDate, formatDateTime } from "@/lib/format-date";
import { partnerOrigin } from "@/lib/partner-tenant";
import { formatPrice, PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/uuid";

/**
 * One candidate's whole record, for the console.
 *
 * THE PARTNER PANEL'S STUDENT SCREEN, for everybody. A class already had this
 * view of the students it enrolled (/partner/students/<id>) while the console
 * had only a row in a list, so support could see that somebody was on a plan
 * but not whether they had ever practised. The practice half is the same code
 * — src/lib/student-progress.ts — so the two screens cannot drift.
 *
 * What is here and NOT in the partner's version is everything a class has no
 * business seeing: the money ledger, the subscription history behind the plan
 * badge, and the controls that grant or withdraw access.
 *
 * This is the record's overview. Every practice attempt and every mock sitting
 * are the two pages beside it (./practice, ./mocks), each opening to the full
 * review of one answer — shared with the partner panel the same way.
 *
 * `requireAdmin()` in the layout is the gate; this page repeats it because a
 * page that depends on a parent layout for its access check is one refactor
 * away from being public.
 */

const date = (d: unknown) => formatDate(d) ?? "—";
const dateTime = (d: unknown) => formatDateTime(d) ?? "—";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
      <p className="mt-0.5 text-sm text-ink">{value}</p>
    </div>
  );
}

const STATUS_CLASS: Record<string, string> = {
  paid: "bg-green-soft text-green-ink",
  created: "bg-warning-soft text-ink",
  failed: "bg-danger-soft text-danger",
};

const SUB_STATUS_CLASS: Record<string, string> = {
  active: "bg-green-soft text-green-ink",
  cancelling: "bg-warning-soft text-ink",
  past_due: "bg-warning-soft text-ink",
  expired: "bg-paper-sunken text-ink-soft",
  cancelled: "bg-paper-sunken text-ink-soft",
};

export default async function AdminStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound(); // see src/lib/uuid.ts
  const [detail, classes] = await Promise.all([adminStudentDetail(id), adminClassChoices()]);
  if (!detail) notFound();

  const { student, totals, progress, subscriptions, ledger, revenue, partnerOrders } = detail;
  const paid = student.plan !== "free";
  /* Straight from the ledger, never summed off the rows below — those are
     capped at fifty. Currencies are kept apart: an INR total added to a USD
     total is a number that means nothing. */
  const collected =
    Object.entries(revenue)
      .map(([c, cents]) => formatPrice(cents, c))
      .join(" + ") || "—";

  return (
    <div className="space-y-6">
      <AdminStudentHeader student={student} tab="overview" />

      <section className={cn(cardClass, "grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4")}>
        <Meta
          label="Plan"
          value={
            paid
              ? `${PLANS[student.plan].label}${student.planExpiresAt ? ` · to ${date(student.planExpiresAt)}` : " · no expiry"}`
              : student.storedPlan === "free"
                ? "Free"
                : /* The column still says what it was; the window has closed and
                     the nightly sweep has not caught up. Every gate already
                     reads this as free — say so rather than showing the tier. */
                  `Free — ${PLANS[student.storedPlan].label} lapsed ${date(student.planExpiresAt)}`
          }
        />
        <Meta
          label="Target"
          value={`${student.targetModule === "academic" ? "Academic" : "General Training"}${student.targetBand ? ` · band ${student.targetBand}` : ""}`}
        />
        <Meta
          label="Joined"
          value={`${date(student.createdAt)}${student.examDate ? ` · exam ${date(student.examDate)}` : ""}`}
        />
        <Meta
          label="Last signed in"
          value={student.lastLoginAt ? dateTime(student.lastLoginAt) : "Never"}
        />
      </section>

      <RecordStats totals={totals}>
        <StatTile
          label="Collected"
          /* Straight through to the rows behind it, the same link the partner
             screen offers — the ledger is site-wide by default. */
          value={
            <Link
              href={`/admin/transactions?q=${encodeURIComponent(student.email)}`}
              className="hover:underline"
            >
              {collected}
            </Link>
          }
          sub="All money received"
          icon={null}
        />
      </RecordStats>

      <section className={cn(cardClass, "p-5")}>
        <h2 className="mb-3 font-semibold text-ink">Access</h2>
        <StudentControls
          studentId={student.id}
          name={student.name}
          plan={student.plan}
          disabled={Boolean(student.deactivatedAt)}
        />
        <p className="mt-3 text-xs text-ink-muted">
          A grant here is the manual path — a payment made off-platform, a support credit, a class we
          invoiced directly. It records no money in the ledger.
        </p>
      </section>

      <section className={cn(cardClass, "p-5")}>
        <h2 className="mb-3 font-semibold text-ink">Class</h2>
        <StudentClassControl
          studentId={student.id}
          current={
            student.partnerId && student.partnerName
              ? {
                  id: student.partnerId,
                  name: student.partnerName,
                  siteUrl: student.partnerSubdomain ? partnerOrigin(student.partnerSubdomain) : null,
                }
              : null
          }
          choices={classes}
        />
        <p className="mt-3 text-xs text-ink-muted">
          To see a class&apos;s white label as its students do, put a test account in it and sign in on
          the class&apos;s site as that account. While it&apos;s in, the class sees it in its student list
          and can open its record and pay for it, so use a clearly named test account and take it out
          when you&apos;re done. Nobody is emailed.
        </p>
      </section>

      <ProgressOverview
        progress={progress}
        targetBand={student.targetBand}
        basePath={`/admin/students/${student.id}`}
      />

      <section className={cn(cardClass, "p-5")}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-ink">Money received</h2>
          <Link
            href={`/admin/transactions?q=${encodeURIComponent(student.email)}`}
            className="text-sm font-medium text-brand hover:underline"
          >
            In the ledger
          </Link>
        </div>
        {ledger.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Nothing has been charged for this account.
            {paid ? " The plan it is on was granted, not bought." : ""}
          </p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {ledger.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <span className="font-medium tabular-nums text-ink">
                  {formatPrice(t.amountCents, t.currency)}
                </span>
                <span className="rounded-full bg-paper-sunken px-2 py-0.5 text-[11px] font-semibold capitalize text-ink-soft">
                  {t.provider}
                </span>
                {t.partnerName && (
                  <Link
                    href={`/admin/partners/${t.partnerId}`}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    {t.partnerName}
                  </Link>
                )}
                {t.providerPaymentId && (
                  <span className="truncate font-mono text-xs text-ink-muted">
                    {t.providerPaymentId}
                  </span>
                )}
                {t.note && <span className="truncate text-xs text-ink-muted">{t.note}</span>}
                <span className="ml-auto text-xs text-ink-muted">{dateTime(t.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cn(cardClass, "p-5")}>
        <h2 className="mb-3 font-semibold text-ink">Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <p className="text-sm text-ink-muted">This account has never been on a plan.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {subscriptions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <span className="font-medium text-ink">{PLANS[s.plan as keyof typeof PLANS].label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    SUB_STATUS_CLASS[s.status] ?? "bg-paper-sunken text-ink-soft",
                  )}
                >
                  {s.status}
                </span>
                <span className="text-xs text-ink-muted">
                  {date(s.currentPeriodStart)} → {s.currentPeriodEnd ? date(s.currentPeriodEnd) : "no expiry"}
                </span>
                {s.priceCents !== null && (
                  <span className="tabular-nums text-xs text-ink-muted">
                    {formatPrice(s.priceCents, s.currency)}
                  </span>
                )}
                <span className="text-xs capitalize text-ink-muted">{s.provider}</span>
                <span className="ml-auto text-xs text-ink-muted">
                  {s.cancelAtPeriodEnd ? "Cancels at period end" : date(s.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Only for a seat a class bought. These are ORDERS, not money — an
          abandoned checkout leaves a `created` row here and nothing above. */}
      {partnerOrders.length > 0 && (
        <section className={cn(cardClass, "p-5")}>
          <h2 className="mb-3 font-semibold text-ink">Partner orders</h2>
          <ul className="divide-y divide-line text-sm">
            {partnerOrders.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <Link
                  href={`/admin/partners/${p.partnerId}`}
                  className="font-medium text-brand hover:underline"
                >
                  {p.partnerName ?? "Deleted partner"}
                </Link>
                <span className="text-xs text-ink-muted">{PLANS[p.plan].label}</span>
                <span className="tabular-nums text-ink">
                  {formatPrice(p.amountCents, p.currency)}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    STATUS_CLASS[p.status],
                  )}
                >
                  {p.status === "paid" ? "Paid" : p.status === "created" ? "Not completed" : "Failed"}
                </span>
                <span className="ml-auto text-xs text-ink-muted">
                  {dateTime(p.paidAt ?? p.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
