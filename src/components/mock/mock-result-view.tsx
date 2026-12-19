import type { ReactNode } from "react";
import type { MockResultData, MockSectionReview } from "@/lib/mock-review";
import { SECTIONS, type SectionKey } from "@/lib/ielts";
import type { Responder } from "@/components/history/attempt-answers";
import { LocalTime } from "@/components/history/local-time";
import { MockSectionReviewBlock } from "@/components/mock/mock-section-review";

/**
 * A completed mock's report: the overall band, each module's band, and a
 * drill-down from every module to its parts and questions.
 *
 * One screen for three readers, like `AttemptDetailView`: the candidate's own
 * /results/[id], and a student's sitting in the admin console and the partner
 * panel. The page loads the report after its own access check and passes, for a
 * student's sitting, a `loadReview` action with its own check bound in. What
 * only the candidate gets — the button that chases a pending AI score, the way
 * on to the next mock — the candidate's page adds around this.
 */
export function MockResultView({
  result,
  loadReview,
  responder = "self",
  afterOverall,
}: {
  result: MockResultData;
  /** Loads one module's answers. Omit for the candidate's own sitting. */
  loadReview?: (section: SectionKey) => Promise<MockSectionReview | null>;
  responder?: Responder;
  /** Rendered between the overall band and the modules. */
  afterOverall?: ReactNode;
}) {
  // The overall band only means what IELTS means by it once all four are in.
  // Until Writing and Speaking are scored it is an average of two, and is
  // labelled as such rather than presented as a real overall.
  const scored = result.bands.filter((b) => b.band !== null).length;
  const indicative = scored < 4;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="display text-2xl">{result.title ?? "Mock result"}</h1>
        <span className="chip capitalize">{result.module}</span>
        {result.completedAt && (
          <span className="text-sm text-ink-muted">
            <LocalTime value={result.completedAt.toISOString()} />
          </span>
        )}
      </div>

      {/* Overall band */}
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-paper-elev py-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {indicative ? "Indicative overall band" : "Overall band"}
        </p>
        <p className="display text-6xl tabular-nums text-brand">{result.overallBand ?? ""}</p>
        {indicative && (
          <p className="max-w-sm px-4 text-center text-xs text-ink-muted">
            {responder === "self"
              ? "Averaged over the modules scored so far. Writing and Speaking are marked by AI a few seconds after you hand in — your full band appears here once they land."
              : "Averaged over the modules scored so far. Writing and Speaking are marked by AI after hand-in; the full band appears once they are scored."}
          </p>
        )}
      </div>

      {afterOverall}

      {/* Per-module bands, each expandable to review its parts and questions */}
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
          By skill · tap to review
        </p>
        {result.bands.map((b) => {
          const sec = SECTIONS[b.section];
          return (
            <MockSectionReviewBlock
              key={b.section}
              sessionId={result.sessionId}
              section={b.section}
              label={sec.label}
              accent={sec.accent}
              band={b.band}
              // Writing/Speaking with nothing left to score (no speech, no
              // recording) are settled, not pending.
              pending={b.band === null && b.pending !== 0}
              unscored={b.band === null && b.pending === 0}
              raw={b.raw}
              total={b.total}
              answered={b.answered}
              asked={b.asked}
              loadReview={loadReview}
              responder={responder}
            />
          );
        })}
      </div>

      <p className="rounded-lg bg-paper-sunken px-3 py-2 text-xs text-ink-muted">
        Listening and Reading bands come from the published Cambridge raw-score (/40) conversion
        tables — a full mock draws a complete 40-mark paper, so they apply here. General Training
        Reading uses its own table. The real exam is equated per version, so treat a band as a close
        guide rather than a promise.
      </p>
    </>
  );
}
