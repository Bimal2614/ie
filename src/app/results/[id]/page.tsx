import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getMockResult } from "@/app/actions/mock";
import { isUuid, redashUuid } from "@/lib/uuid";
import { buttonVariants } from "@/components/ui/button";
import { MockResultView } from "@/components/mock/mock-result-view";
import { SpeakingScoreTrigger } from "@/components/mock/speaking-score-trigger";

/**
 * Room for the scoring this page can trigger.
 *
 * The report's score trigger calls the Writing and Speaking scorers directly, and
 * a whole Speaking module is tens of seconds per wave. At the platform default
 * that call was killed mid-batch, so the page went on showing "awaiting band" for
 * answers it had already paid to score. Same ceiling as the pages that submit.
 */
export const maxDuration = 300;

export const metadata: Metadata = { title: "Mock result · IELTSVega", robots: { index: false } };

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const redashed = redashUuid(id);
  if (redashed) redirect(`/results/${redashed}`);
  if (!isUuid(id)) notFound(); // see src/lib/uuid.ts
  const result = await getMockResult(id);
  if (!result) notFound();

  // Writing and Speaking are scored asynchronously after submit.
  const aiPending = result.bands.some(
    (b) => (b.section === "speaking" || b.section === "writing") && b.band === null,
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <MockResultView
        result={result}
        // Writing + Speaking are scored after submit — this fires it and refreshes.
        afterOverall={aiPending && <SpeakingScoreTrigger sessionId={result.sessionId} />}
      />

      <div className="flex flex-wrap gap-3">
        <Link href="/mock-tests" className={buttonVariants({ variant: "default" })}>
          <Sparkles className="size-4" /> Take another mock
        </Link>
        <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
