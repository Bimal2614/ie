import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { BandCell } from "@/components/dashboard/ui";
import { LocalTime } from "@/components/history/local-time";
import { ListControls, Pager } from "@/components/ui/list-controls";
import { SECTIONS } from "@/lib/ielts";
import type { Page } from "@/lib/pagination";
import type { MockFilter, MockSittingRow, MockSittingsRequest } from "@/lib/student-history";
import { cn } from "@/lib/utils";

/**
 * Every mock a student has started, newest first — the finished ones with their
 * bands and a way into the review, the rest with how far they got.
 *
 * Only a sitting with a report opens: the report is what the review is built on,
 * and an unfinished paper has none. Its status says why.
 */

const FILTERS: ReadonlyArray<{ key: MockFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "completed", label: "Completed" },
  { key: "unfinished", label: "Unfinished" },
];

const STATUS: Record<MockSittingRow["status"], { label: string; className: string }> = {
  completed: { label: "Completed", className: "bg-green-soft text-green-ink" },
  in_progress: { label: "In progress", className: "bg-info-soft text-info" },
  abandoned: { label: "Abandoned", className: "bg-paper-sunken text-ink-soft" },
  expired: { label: "Ran out of time", className: "bg-warning-soft text-ink" },
};

export function MockSittings({
  page,
  req,
  basePath,
}: {
  page: Page<MockSittingRow>;
  req: MockSittingsRequest;
  /** The student's overview page; this list and each review hang off it. */
  basePath: string;
}) {
  const listPath = `${basePath}/mocks`;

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
          {req.filter === "all" ? "No mock tests started yet." : "No sittings match that."}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {page.rows.map((m) => (
            <SittingRow key={m.sessionId} sitting={m} href={`${basePath}/mocks/${m.sessionId}`} />
          ))}
        </ul>
      )}

      <Pager basePath={listPath} req={req} page={page} noun="sitting" />
    </>
  );
}

function SittingRow({ sitting: m, href }: { sitting: MockSittingRow; href: string }) {
  const status = STATUS[m.status];
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-ink">{m.title ?? "Full mock test"}</span>
          <span className="chip capitalize">{m.module}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", status.className)}>
            {status.label}
          </span>
        </span>
        <span className="mt-0.5 block text-xs text-ink-muted">
          Started <LocalTime value={m.startedAt.toISOString()} />
          {m.completedAt ? (
            <>
              {" · finished "}
              <LocalTime value={m.completedAt.toISOString()} />
            </>
          ) : m.status === "in_progress" && m.currentSection ? (
            ` · now in ${SECTIONS[m.currentSection]?.label ?? m.currentSection}`
          ) : null}
        </span>
      </span>

      {m.hasResult ? (
        <div className="grid w-full shrink-0 grid-cols-5 gap-1.5 text-center sm:w-64">
          <BandCell label="L" value={m.listeningBand} />
          <BandCell label="R" value={m.readingBand} />
          <BandCell label="W" value={m.writingBand} />
          <BandCell label="S" value={m.speakingBand} />
          <BandCell label="Overall" value={m.overallBand} highlight />
        </div>
      ) : (
        <span className="shrink-0 text-xs text-ink-muted">No report</span>
      )}
    </>
  );

  const row = "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center";
  return (
    <li>
      {m.hasResult ? (
        <Link href={href} className={cn(row, "transition-colors hover:bg-paper-sunken")}>
          {body}
          <ChevronRight className="hidden size-4 shrink-0 text-ink-muted sm:block" />
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
