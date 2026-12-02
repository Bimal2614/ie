import "server-only";

import { and, desc, eq, gte, sql } from "drizzle-orm";

import { db } from "@/db";
import { mockTestResults, mockTestSessions, mockTests, userResponses } from "@/db/schema";
import type { QuestionTypeKey, SectionKey } from "@/lib/ielts";

/**
 * One candidate's practice record — the same questions, whoever is looking.
 *
 * THIS FILE TAKES A USER ID AND ASKS NOTHING ELSE, which is why it is not in
 * src/lib/partners.ts: every read in that file is scoped by `partnerId` and has
 * to stay that way. The access check therefore belongs to the caller, and each
 * one makes it in the way that suits it — `partnerStudentDetail` with a
 * `partner_id` predicate on the student row, `adminStudentDetail` with the
 * `requireAdmin()` the whole console sits behind.
 *
 * It exists because the admin console wanted the partner panel's student screen
 * verbatim. Copying the queries would have meant two definitions of "what a
 * section average is" drifting apart the first time either was corrected.
 *
 * These are the SUMMARIES — the overview a student's page opens on. The full,
 * paged lists behind them (every attempt, every sitting) are
 * src/lib/student-history.ts.
 */

export type SectionProgress = {
  section: SectionKey;
  attempts: number;
  answers: number;
  graded: number;
  correct: number;
  avgBand: number | null;
  lastAt: Date | null;
};

/** Attempts on one UTC calendar day. */
export type PracticeDay = {
  /** YYYY-MM-DD, UTC. */
  date: string;
  attempts: number;
};

/** Lifetime practice at one task type, within one section. */
export type TypeProgress = {
  section: SectionKey;
  questionType: QuestionTypeKey;
  attempts: number;
  answers: number;
  graded: number;
  correct: number;
  /** Objective types: share of graded marks right, 0–100. Null when none graded. */
  accuracy: number | null;
  /** AI-scored types: mean band. Null when none scored. */
  avgBand: number | null;
  lastAt: Date;
};

/** One completed mock on the band trend. Bands are numbers here, not text. */
export type MockPoint = {
  sessionId: string;
  title: string | null;
  at: Date;
  overall: number | null;
  listening: number | null;
  reading: number | null;
  writing: number | null;
  speaking: number | null;
};

export type StudentProgress = {
  sections: SectionProgress[];
  /** The last `ACTIVITY_DAYS` days, oldest first, idle days included as zero. */
  daily: PracticeDay[];
  /** Every task type practised, most-practised first. */
  byType: TypeProgress[];
  /** The most recent completed mocks, OLDEST first — the order a trend reads in. */
  mockTrend: MockPoint[];
};

/** How far back the activity chart looks. */
export const ACTIVITY_DAYS = 30;
/** How many completed mocks the band trend carries. */
export const MOCK_TREND_POINTS = 20;
/**
 * A backstop on the per-type breakdown, not paging: there are 23 task types and
 * a type can appear under two sections, so a real candidate stops well short.
 */
const MAX_TYPE_ROWS = 100;

const DAY_MS = 24 * 60 * 60 * 1000;

const toBand = (v: string | number | null): number | null => {
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** YYYY-MM-DD of an instant, in UTC — the same key Postgres groups by below. */
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/**
 * Everything a student's overview draws, in four parallel queries.
 *
 * Served by `user_responses_user_created_idx` and `mock_results_user_idx`, both
 * of which already exist — see src/db/schema.ts.
 *
 * DAYS ARE UTC. The page is rendered on the server for a viewer whose timezone it
 * does not know — the same reason src/lib/format-date.ts formats in UTC — and a
 * chart bucketed in one zone and labelled in another would put an evening's
 * practice on the wrong bar. The chart says so.
 */
export async function studentProgress(
  userId: string,
  now: Date = new Date(),
): Promise<StudentProgress> {
  const todayStart = Date.parse(`${utcDay(now.getTime())}T00:00:00Z`);
  const firstDay = todayStart - (ACTIVITY_DAYS - 1) * DAY_MS;
  const dayKey = sql<string>`to_char((${userResponses.createdAt} at time zone 'UTC')::date, 'YYYY-MM-DD')`;

  const [sections, days, types, mocks] = await Promise.all([
    db
      .select({
        section: userResponses.section,
        attempts: sql<number>`count(distinct ${userResponses.attemptId})::int`,
        answers: sql<number>`count(*)::int`,
        graded: sql<number>`count(*) filter (where ${userResponses.isCorrect} is not null or ${userResponses.band} is not null)::int`,
        correct: sql<number>`count(*) filter (where ${userResponses.isCorrect})::int`,
        avgBand: sql<number | null>`avg(${userResponses.band})::float`,
        lastAt: sql<Date | null>`max(${userResponses.createdAt})`,
      })
      .from(userResponses)
      .where(eq(userResponses.userId, userId))
      .groupBy(userResponses.section),
    db
      .select({
        date: dayKey,
        attempts: sql<number>`count(distinct ${userResponses.attemptId})::int`,
      })
      .from(userResponses)
      .where(and(eq(userResponses.userId, userId), gte(userResponses.createdAt, new Date(firstDay))))
      .groupBy(dayKey),
    // Section AND type: matching and completion types are asked in both
    // Listening and Reading, and "weak at Listening table completion" is a
    // different finding from the Reading one.
    db
      .select({
        section: userResponses.section,
        questionType: userResponses.questionType,
        attempts: sql<number>`count(distinct ${userResponses.attemptId})::int`,
        answers: sql<number>`count(*)::int`,
        graded: sql<number>`count(*) filter (where ${userResponses.isCorrect} is not null)::int`,
        correct: sql<number>`count(*) filter (where ${userResponses.isCorrect})::int`,
        avgBand: sql<number | null>`avg(${userResponses.band})::float`,
        lastAt: sql<Date>`max(${userResponses.createdAt})`,
      })
      .from(userResponses)
      .where(eq(userResponses.userId, userId))
      .groupBy(userResponses.section, userResponses.questionType)
      .orderBy(sql`count(distinct ${userResponses.attemptId}) desc`)
      .limit(MAX_TYPE_ROWS),
    db
      .select({
        sessionId: mockTestResults.sessionId,
        title: mockTests.title,
        // When the paper was handed in; the result row is written in the same
        // transaction, so it stands in for a session missing its timestamp.
        at: sql<Date>`coalesce(${mockTestSessions.completedAt}, ${mockTestResults.createdAt})`,
        overall: mockTestResults.overallBand,
        listening: mockTestResults.listeningBand,
        reading: mockTestResults.readingBand,
        writing: mockTestResults.writingBand,
        speaking: mockTestResults.speakingBand,
      })
      .from(mockTestResults)
      .innerJoin(mockTestSessions, eq(mockTestSessions.id, mockTestResults.sessionId))
      .leftJoin(mockTests, eq(mockTests.id, mockTestResults.mockTestId))
      .where(eq(mockTestResults.userId, userId))
      .orderBy(desc(mockTestResults.createdAt))
      .limit(MOCK_TREND_POINTS),
  ]);

  const byDay = new Map(days.map((d) => [d.date, Number(d.attempts)]));
  const daily: PracticeDay[] = Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const date = utcDay(firstDay + i * DAY_MS);
    return { date, attempts: byDay.get(date) ?? 0 };
  });

  return {
    sections,
    daily,
    byType: types.map((t) => ({
      section: t.section,
      questionType: t.questionType,
      attempts: Number(t.attempts),
      answers: Number(t.answers),
      graded: Number(t.graded),
      correct: Number(t.correct),
      accuracy: t.graded > 0 ? Math.round((Number(t.correct) / Number(t.graded)) * 100) : null,
      avgBand: t.avgBand === null ? null : Number(t.avgBand),
      lastAt: new Date(t.lastAt),
    })),
    mockTrend: mocks.reverse().map((m) => ({
      sessionId: m.sessionId,
      title: m.title,
      at: new Date(m.at),
      overall: toBand(m.overall),
      listening: toBand(m.listening),
      reading: toBand(m.reading),
      writing: toBand(m.writing),
      speaking: toBand(m.speaking),
    })),
  };
}

export type StudentTotals = {
  attempts: number;
  answers: number;
  avgBand: number | null;
  /** Focus time recorded across every answer, in seconds. */
  timeSpentSec: number;
  lastActiveAt: Date | null;
  mocks: number;
  bestMockBand: number | null;
};

/**
 * The lifetime figures behind the overview.
 *
 * Separate from `studentProgress` because they are a different question: the
 * band trend is bounded at `MOCK_TREND_POINTS`, so "best mock band" read off it
 * would quietly mean "best of the last twenty".
 */
export async function studentTotals(userId: string): Promise<StudentTotals> {
  const [[practice], [mocks]] = await Promise.all([
    db
      .select({
        attempts: sql<number>`count(distinct ${userResponses.attemptId})::int`,
        answers: sql<number>`count(*)::int`,
        avgBand: sql<number | null>`avg(${userResponses.band})::float`,
        timeSpentSec: sql<number>`coalesce(sum(${userResponses.timeSpentSec}), 0)::int`,
        lastAt: sql<Date | null>`max(${userResponses.createdAt})`,
      })
      .from(userResponses)
      .where(eq(userResponses.userId, userId)),
    db
      .select({
        taken: sql<number>`count(*)::int`,
        // Numeric column, so the cast is what makes this a band in JS rather
        // than the driver's string.
        best: sql<number | null>`max(${mockTestResults.overallBand})::float`,
      })
      .from(mockTestResults)
      .where(eq(mockTestResults.userId, userId)),
  ]);

  return {
    attempts: practice?.attempts ?? 0,
    answers: practice?.answers ?? 0,
    avgBand: practice?.avgBand ?? null,
    timeSpentSec: practice?.timeSpentSec ?? 0,
    lastActiveAt: practice?.lastAt ?? null,
    mocks: mocks?.taken ?? 0,
    bestMockBand: mocks?.best ?? null,
  };
}
