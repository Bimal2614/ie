import "server-only";

import { and, count, desc, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import { mockTestResults, mockTestSessions, mockTests, userResponses } from "@/db/schema";
import { countAttempts, rollUpAttempts, type AttemptRow } from "@/lib/attempts";
import type { SectionKey } from "@/lib/ielts";
import { limitOffset, toPage, type Page, type PageRequest } from "@/lib/pagination";

/**
 * A candidate's whole history, a page at a time — every practice attempt and
 * every mock sitting, for the admin console and the partner panel.
 *
 * TAKES A USER ID AND ASKS NOTHING ELSE, like src/lib/student-progress.ts: the
 * caller has already proved it may read this student. The overview summarises;
 * these are the lists behind it, paged rather than capped, because "the last
 * twenty" stops answering "did they ever do Reading Passage 3?" the week a
 * student gets busy.
 */

/* ------------------------------------------------------------------ *
 * Practice
 * ------------------------------------------------------------------ */

export const PRACTICE_FILTERS = ["all", "listening", "reading", "writing", "speaking"] as const;
export type PracticeFilter = (typeof PRACTICE_FILTERS)[number];

/** Newest first is the only order — an attempt list is read as a feed. */
const PRACTICE_SORTS = ["recent"] as const;

export type PracticeHistoryRequest = PageRequest<(typeof PRACTICE_SORTS)[number], PracticeFilter>;

export const PRACTICE_HISTORY_DEFAULTS = {
  sorts: PRACTICE_SORTS,
  defaultSort: "recent" as const,
  filters: PRACTICE_FILTERS,
  defaultFilter: "all" as PracticeFilter,
};

/** One page of attempts — one row per submit, not per answer. */
export async function practiceHistory(
  userId: string,
  req: PracticeHistoryRequest,
): Promise<Page<AttemptRow>> {
  const where = and(
    eq(userResponses.userId, userId),
    req.filter === "all" ? undefined : eq(userResponses.section, req.filter as SectionKey),
  );
  const { limit, offset } = limitOffset(req);
  const [rows, total] = await Promise.all([
    rollUpAttempts(where, { newestFirst: true, limit, offset }),
    countAttempts(where),
  ]);
  return toPage(rows, total, req);
}

/* ------------------------------------------------------------------ *
 * Mock sittings
 * ------------------------------------------------------------------ */

export const MOCK_FILTERS = ["all", "completed", "unfinished"] as const;
export type MockFilter = (typeof MOCK_FILTERS)[number];

const MOCK_SORTS = ["started"] as const;

export type MockSittingsRequest = PageRequest<(typeof MOCK_SORTS)[number], MockFilter>;

export const MOCK_SITTINGS_DEFAULTS = {
  sorts: MOCK_SORTS,
  defaultSort: "started" as const,
  filters: MOCK_FILTERS,
  defaultFilter: "all" as MockFilter,
};

export type MockSittingRow = {
  sessionId: string;
  title: string | null;
  module: "academic" | "general";
  status: "in_progress" | "completed" | "abandoned" | "expired";
  /** The module an unfinished sitting stopped in. */
  currentSection: SectionKey | null;
  startedAt: Date;
  completedAt: Date | null;
  /** True once a report exists — the only sittings with a review to open. */
  hasResult: boolean;
  overallBand: string | null;
  listeningBand: string | null;
  readingBand: string | null;
  writingBand: string | null;
  speakingBand: string | null;
};

/**
 * One page of sittings, newest first — INCLUDING the unfinished ones.
 *
 * A paper started and walked away from is half of what a teacher wants to know
 * ("she has started four mocks and finished none"), and the results table alone
 * cannot say it: a report is written only at hand-in. So this reads the
 * sessions, and joins the report where there is one.
 *
 * Served by `mock_sessions_user_idx`; the report join is on its unique
 * `session_id`.
 */
export async function mockSittings(
  userId: string,
  req: MockSittingsRequest,
): Promise<Page<MockSittingRow>> {
  const where = and(
    eq(mockTestSessions.userId, userId),
    req.filter === "completed"
      ? eq(mockTestSessions.status, "completed")
      : req.filter === "unfinished"
        ? ne(mockTestSessions.status, "completed")
        : undefined,
  );
  const { limit, offset } = limitOffset(req);

  const [rows, [total]] = await Promise.all([
    db
      .select({
        sessionId: mockTestSessions.id,
        title: mockTests.title,
        module: mockTestSessions.module,
        status: mockTestSessions.status,
        currentSection: mockTestSessions.currentSection,
        startedAt: mockTestSessions.startedAt,
        completedAt: mockTestSessions.completedAt,
        resultId: mockTestResults.id,
        overallBand: mockTestResults.overallBand,
        listeningBand: mockTestResults.listeningBand,
        readingBand: mockTestResults.readingBand,
        writingBand: mockTestResults.writingBand,
        speakingBand: mockTestResults.speakingBand,
      })
      .from(mockTestSessions)
      .leftJoin(mockTests, eq(mockTests.id, mockTestSessions.mockTestId))
      .leftJoin(mockTestResults, eq(mockTestResults.sessionId, mockTestSessions.id))
      .where(where)
      // The id breaks ties so OFFSET paging is a total order.
      .orderBy(desc(mockTestSessions.startedAt), desc(mockTestSessions.id))
      .limit(limit)
      .offset(offset),
    db.select({ n: count() }).from(mockTestSessions).where(where),
  ]);

  return toPage(
    rows.map(({ resultId, ...r }) => ({ ...r, hasResult: resultId !== null })),
    Number(total?.n ?? 0),
    req,
  );
}
