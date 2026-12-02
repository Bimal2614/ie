import { notFound } from "next/navigation";

import { PartnerStudentHeader } from "@/components/partner/partner-student-header";
import { ReceiptLink } from "@/components/partner/receipt-link";
import { StudentActions } from "@/components/partner/student-actions";
import { cardClass, StatTile } from "@/components/dashboard/ui";
import { ProgressOverview } from "@/components/student-record/progress-overview";
import { RecordStats } from "@/components/student-record/record-stats";
import { formatDuration } from "@/lib/format-duration";
import { quotesFor } from "@/lib/partner-pricing";
import { isUuid } from "@/lib/uuid";
import { partnerContext, partnerStudentDetail } from "@/lib/partners";
import { DEFAULT_CURRENCY, formatPrice, PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/format-date";

/**
 * One student's record, as their class sees it — the overview. Every practice
 * attempt and every mock sitting are the two pages beside it (./practice,
 * ./mocks), each opening to the full review of one answer, the same screens the
 * admin console uses.
 *
 * THE 404 IS THE ACCESS CHECK. `partnerStudentDetail` returns null for a
 * student who is not this partner's, so a guessed uuid is indistinguishable
 * from one that does not exist.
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

export default async function PartnerStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound(); // see src/lib/uuid.ts
  const { partner, rate } = await partnerContext();
  const detail = await partnerStudentDetail(partner.id, id);
  if (!detail) notFound();

  const { student, totals, progress, payments } = detail;
  const paid = student.plan !== "free";

  return (
    <div className="space-y-6">
      <PartnerStudentHeader student={student} tab="overview" />

      <section className={cn(cardClass, "grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4")}>
        <Meta
          label="Plan"
          value={
            paid
              ? `${PLANS[student.plan].label}${student.planExpiresAt ? ` · to ${date(student.planExpiresAt)}` : " · no expiry"}`
              : "Free — awaiting payment"
          }
        />
        <Meta
          label="Target"
          value={`${student.targetModule === "academic" ? "Academic" : "General Training"}${student.targetBand ? ` · band ${student.targetBand}` : ""}`}
        />
        <Meta label="Enrolled" value={date(student.joinedAt)} />
        <Meta
          label="Last signed in"
          value={student.lastLoginAt ? date(student.lastLoginAt) : "Never"}
        />
      </section>

      <RecordStats totals={totals}>
        <StatTile
          label="Practice time"
          value={formatDuration(totals.timeSpentSec) ?? "—"}
          sub={
            totals.lastActiveAt ? `Last practised ${date(totals.lastActiveAt)}` : "No practice yet"
          }
          icon={null}
        />
      </RecordStats>

      <section className={cn(cardClass, "p-5")}>
        <StudentActions
          studentId={student.id}
          quotes={quotesFor(DEFAULT_CURRENCY, rate)}
          onPaidPlan={paid}
          canAct={partner.status === "active"}
        />
      </section>

      <ProgressOverview
        progress={progress}
        targetBand={student.targetBand}
        basePath={`/partner/students/${student.id}`}
      />

      <section className={cn(cardClass, "p-5")}>
        <h2 className="mb-3 font-semibold text-ink">Payments</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Nothing has been paid for this student yet.
          </p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                <span className="font-medium text-ink">{PLANS[p.plan].label}</span>
                <span className="tabular-nums text-ink">{formatPrice(p.amountCents, p.currency)}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    p.status === "paid" && "bg-green-soft text-green-ink",
                    p.status === "created" && "bg-warning-soft text-ink",
                    p.status === "failed" && "bg-danger-soft text-danger",
                  )}
                >
                  {p.status === "paid" ? "Paid" : p.status === "created" ? "Not completed" : "Failed"}
                </span>
                <span className="ml-auto text-xs text-ink-muted">
                  {dateTime(p.paidAt ?? p.createdAt)}
                </span>
                {/* Only a settled payment has one — see `ReceiptLink`. */}
                {p.status === "paid" && (
                  <ReceiptLink paymentId={p.id} label="Receipt" studentName={student.name} />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
