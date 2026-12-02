import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The top of every page about one student, in both panels: the way back, who
 * the student is, and the three views of their record.
 *
 * The record is three PAGES, not tabs over one: the overview, every practice
 * attempt, every mock sitting. The two lists are paged and filtered through the
 * query string (src/lib/pagination.ts), and a list that shares its URL with
 * other tabs has to carry their state too — separate routes keep each one's
 * query string its own, and make "Priya's Reading attempts, page 2" a link.
 *
 * What goes in the header differs by panel — the console flags a disabled
 * account and links the class; the partner panel shows neither — so each panel
 * composes this rather than this knowing about either.
 */

export type RecordTab = "overview" | "practice" | "mocks";

const TABS: ReadonlyArray<{ key: RecordTab; label: string; path: string }> = [
  { key: "overview", label: "Overview", path: "" },
  { key: "practice", label: "Practice", path: "/practice" },
  { key: "mocks", label: "Mock tests", path: "/mocks" },
];

const BACK_LINK =
  "inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink";

export function RecordHeader({
  back,
  title,
  badges,
  subtitle,
  note,
  basePath,
  tab,
}: {
  back: { href: string; label: string };
  title: string;
  /** Status chips beside the name. */
  badges?: ReactNode;
  subtitle?: ReactNode;
  /** A line under the subtitle, for something that needs saying (a disabled account). */
  note?: ReactNode;
  /** The student's overview page; the other two views hang off it. */
  basePath: string;
  tab: RecordTab;
}) {
  return (
    <div>
      <Link href={back.href} className={BACK_LINK}>
        <ArrowLeft className="size-4" /> {back.label}
      </Link>
      <h1 className="display mt-2 flex flex-wrap items-center gap-2 text-2xl text-ink">
        {title}
        {badges}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      {note}

      <nav aria-label="Student record" className="mt-4 flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`${basePath}${t.path}`}
            aria-current={t.key === tab ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              t.key === tab
                ? "border-brand text-brand"
                : "border-transparent text-ink-soft hover:text-ink",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/**
 * The top of a page reviewing ONE thing a student did — an attempt, a mock.
 *
 * Not the full header: the review below has its own heading (the task type, the
 * paper's title), and a page has one h1. This says whose it is and how to get
 * back to the list it was opened from.
 */
export function RecordCrumb({
  back,
  studentName,
  studentHref,
}: {
  back: { href: string; label: string };
  studentName: string;
  studentHref: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link href={back.href} className={BACK_LINK}>
        <ArrowLeft className="size-4" /> {back.label}
      </Link>
      <Link
        href={studentHref}
        className="rounded-full bg-paper-sunken px-3 py-1 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        {studentName}
      </Link>
    </div>
  );
}
