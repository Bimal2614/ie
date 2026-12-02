import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAttemptDetail } from "@/app/actions/history";
import { isUuid, redashUuid } from "@/lib/uuid";
import { AttemptDetailView, canRenderAttempt } from "@/components/history/attempt-detail-view";
import { HistoryDayLink } from "@/components/history/local-time";

export const metadata: Metadata = { title: "Attempt · IELTSVega", robots: { index: false } };

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A stale bookmark or a truncated shared link is a 404, not a crash: the
  // attempt id reaches a `uuid` column, where "abc" is a driver cast error
  // served as a 500. See src/lib/uuid.ts.
  const redashed = redashUuid(id);
  if (redashed) redirect(`/history/${redashed}`);
  if (!isUuid(id)) notFound();

  const a = await getAttemptDetail(id);
  if (!a || !canRenderAttempt(a)) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <HistoryDayLink
        iso={a.createdAt.toISOString()}
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" /> History
      </HistoryDayLink>

      <AttemptDetailView attempt={a} />
    </div>
  );
}
