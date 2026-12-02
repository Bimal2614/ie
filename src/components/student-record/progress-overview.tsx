import Link from "next/link";

import { cardClass } from "@/components/dashboard/ui";
import { LocalTime } from "@/components/history/local-time";
import { QUESTION_TYPES, SECTIONS } from "@/lib/ielts";
import { ACTIVITY_DAYS, type StudentProgress } from "@/lib/student-progress";
import { cn } from "@/lib/utils";
import { ActivityChart } from "./activity-chart";
import { BandTrendChart } from "./band-trend-chart";

/**
 * A student's progress at a glance — the overview both panels open a student
 * on, below their own header and controls.
 *
 * Summaries only. Each one points at the list that backs it: the band trend at
 * Mock tests, the task types and activity at Practice. Nothing here is the only
 * place a number can be read.
 */
export function ProgressOverview({
  progress,
  targetBand,
  basePath,
}: {
  progress: StudentProgress;
  /** The student's own target, as stored. Drawn on the band trend. */
  targetBand: string | null;
  /** The student's overview page; the lists and reviews hang off it. */
  basePath: string;
}) {
  const { sections, daily, byType, mockTrend } = progress;
  const target = targetBand === null ? null : Number(targetBand);
  const totalDays = daily.reduce((t, d) => t + d.attempts, 0);
  const activeDays = daily.filter((d) => d.attempts > 0).length;

  return (
    <div className="space-y-6">
      <section className={cn(cardClass, "p-5")}>
        <h2 className="mb-3 font-semibold text-ink">Progress by section</h2>
        {sections.length === 0 ? (
          <p className="text-sm text-ink-muted">Nothing practised yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((s) => (
              <div key={s.section} className="rounded-xl bg-paper-sunken p-4">
                <p className="text-sm font-semibold text-ink">{SECTIONS[s.section].label}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
                  {s.avgBand === null
                    ? s.graded === 0
                      ? "—"
                      : `${Math.round((s.correct / Math.max(s.graded, 1)) * 100)}%`
                    : s.avgBand.toFixed(1)}
                </p>
                <p className="text-xs text-ink-muted">
                  {s.avgBand === null ? "accuracy" : "average band"}
                </p>
                <p className="mt-2 text-xs text-ink-muted tabular-nums">
                  {s.attempts} attempt{s.attempts === 1 ? "" : "s"} · {s.answers} answers
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={cn(cardClass, "p-5")}>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-ink">Mock test bands</h2>
          <Link href={`${basePath}/mocks`} className="text-sm font-medium text-brand hover:underline">
            Every sitting
          </Link>
        </div>
        <p className="mb-4 text-xs text-ink-muted">
          Overall band for each completed mock, oldest first
          {target !== null && Number.isFinite(target) ? ", against the target band" : ""}. Select
          a sitting to review it.
        </p>
        {mockTrend.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">No completed mock tests yet.</p>
        ) : (
          <BandTrendChart
            points={mockTrend.flatMap((m) =>
              // A report with no overall yet is plotted once it has one; it is
              // still in the Mock tests list meanwhile.
              m.overall === null
                ? []
                : [
                    {
                      sessionId: m.sessionId,
                      title: m.title,
                      at: m.at.toISOString(),
                      overall: m.overall,
                      listening: m.listening,
                      reading: m.reading,
                      writing: m.writing,
                      speaking: m.speaking,
                    },
                  ],
            )}
            target={target !== null && Number.isFinite(target) ? target : null}
            reviewBase={`${basePath}/mocks`}
          />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cn(cardClass, "p-5")}>
          <h2 className="font-semibold text-ink">Practice activity</h2>
          <p className="mb-4 mt-1 text-xs text-ink-muted">
            {totalDays} attempt{totalDays === 1 ? "" : "s"} on {activeDays} of the last{" "}
            {ACTIVITY_DAYS} days (UTC).
          </p>
          <ActivityChart days={daily} />
        </section>

        <section className={cn(cardClass, "flex flex-col p-5")}>
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold text-ink">By task type</h2>
            <Link
              href={`${basePath}/practice`}
              className="text-sm font-medium text-brand hover:underline"
            >
              Every attempt
            </Link>
          </div>
          <p className="mb-3 text-xs text-ink-muted">
            Most-practised first. Objective tasks show accuracy; Writing and Speaking show the
            average band.
          </p>
          {byType.length === 0 ? (
            <p className="text-sm text-ink-muted">Nothing practised yet.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-line overflow-y-auto">
              {byType.map((t) => (
                <li key={`${t.section}-${t.questionType}`} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ink">
                      {QUESTION_TYPES[t.questionType]?.label ?? t.questionType}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {SECTIONS[t.section]?.label ?? t.section} · {t.attempts} attempt
                      {t.attempts === 1 ? "" : "s"} · last{" "}
                      <LocalTime
                        value={t.lastAt.toISOString()}
                        options={{ day: "numeric", month: "short" }}
                      />
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                    {t.avgBand !== null
                      ? t.avgBand.toFixed(1)
                      : t.accuracy !== null
                        ? `${t.accuracy}%`
                        : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
