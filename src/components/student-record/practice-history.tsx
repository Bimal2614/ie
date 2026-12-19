import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { AttemptScoreChip } from "@/components/history/attempt-score";
import { LocalTime } from "@/components/history/local-time";
import { ListControls, Pager } from "@/components/ui/list-controls";
import type { AttemptRow } from "@/lib/attempts";
import { formatDuration } from "@/lib/format-duration";
import { QUESTION_TYPES, SECTIONS } from "@/lib/ielts";
import type { Page } from "@/lib/pagination";
import type { PracticeFilter, PracticeHistoryRequest } from "@/lib/student-history";

/**
 * Every practice attempt a student has submitted, newest first, a page at a
 * time — one row per submit, opening to the full review of it.
 *
 * Presentational, like every list in the panels: the filter chips and the pager
 * only rewrite the URL, and the page re-queries.
 */

const FILTERS: ReadonlyArray<{ key: PracticeFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "listening", label: "Listening" },
  { key: "reading", label: "Reading" },
  { key: "writing", label: "Writing" },
  { key: "speaking", label: "Speaking" },
];

export function PracticeHistory({
  page,
  req,
  basePath,
}: {
  page: Page<AttemptRow>;
  req: PracticeHistoryRequest;
  /** The student's overview page; this list and each review hang off it. */
  basePath: string;
}) {
  const listPath = `${basePath}/practice`;

  return (
    <>
      <ListControls
        basePath={listPath}
        req={req}
        filters={FILTERS}
        sorts={[]}
        searchable={false}
      />

      {page.rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-ink-muted">
          {req.filter === "all"
            ? "No practice attempts yet."
            : `No ${SECTIONS[req.filter].label} attempts yet.`}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {page.rows.map((a) => (
            <AttemptRowItem key={a.attemptId} attempt={a} href={`${basePath}/attempts/${a.attemptId}`} />
          ))}
        </ul>
      )}

      <Pager basePath={listPath} req={req} page={page} noun="attempt" />
    </>
  );
}

function AttemptRowItem({ attempt: a, href }: { attempt: AttemptRow; href: string }) {
  const sec = SECTIONS[a.section];
  const spent = formatDuration(a.timeSpentSec);

  return (
    <li>
      <Link href={href} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-paper-sunken">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-ink">
              {QUESTION_TYPES[a.questionType]?.label ?? a.questionType}
            </span>
            {sec && <span className={`chip chip-${sec.accent}`}>{sec.label}</span>}
          </span>
          <span className="mt-0.5 block truncate text-xs text-ink-muted">
            {a.setTitle ?? "Untitled set"} · {a.questions} question{a.questions === 1 ? "" : "s"}
            {spent ? ` · ${spent}` : ""} · <LocalTime value={a.createdAt.toISOString()} />
          </span>
        </span>
        <AttemptScoreChip
          correct={a.correct}
          graded={a.graded}
          avgBand={a.avgBand}
          pending={a.pending}
          section={a.section}
          className="shrink-0"
        />
        <ChevronRight className="size-4 shrink-0 text-ink-muted" />
      </Link>
    </li>
  );
}
