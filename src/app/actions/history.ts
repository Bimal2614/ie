"use server";

import { and, eq, gte, lt, count, sql, desc } from "drizzle-orm";
import { db } from "@/db";
import { userResponses, questions, questionSets } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import type { SectionKey, QuestionTypeKey } from "@/lib/ielts";
import type { SetLayout } from "@/lib/question-content";
import { mediaUrl, safeQuestionContent } from "@/lib/media-urls";
import {
  loadAttemptFor,
  rollUpAttempts,
  type AttemptDetail,
  type AttemptRow,
} from "@/lib/attempts";
import { responseFor } from "@/lib/record-viewer";
import { isUuid } from "@/lib/uuid";
import { scorableResponse } from "@/lib/scoring/pending";

/*
 * The attempt types live with their loaders in src/lib/attempts.ts — that file
 * takes a user id, so it cannot be a "use server" module. Re-exported so every
 * component that already imports them from here keeps one import.
 */
export type { AttemptDetail, AttemptItem, AttemptRow } from "@/lib/attempts";

/* ------------------------------------------------------------------ *
 * Day boundaries
 *
 * A "day" is the user's local day, but createdAt is stored in UTC. The page
 * passes a plain YYYY-MM-DD plus the browser's offset so "today" means the
 * same thing on screen as it does in the query.
 * ------------------------------------------------------------------ */

/**
 * Ceilings on the grouped day queries.
 *
 * Both already aggregate in SQL, so they return tens of rows rather than one per
 * answer — these are backstops, not pagination. Without them the row count is
 * bounded only by how much a single user did in a day, which is the kind of
 * assumption that holds right up until it doesn't.
 */
const MAX_GROUPED_ROWS = 200;
const MAX_ATTEMPTS_PER_DAY = 500;

function dayBounds(date: string, tzOffsetMinutes: number): { start: Date; end: Date } {
  // Date.UTC of local midnight, pushed back by the offset to get the UTC instant.
  const [y, m, d] = date.split("-").map(Number);
  const startUtcMs = Date.UTC(y, m - 1, d) + tzOffsetMinutes * 60_000;
  return { start: new Date(startUtcMs), end: new Date(startUtcMs + 24 * 60 * 60 * 1000) };
}

/* ------------------------------------------------------------------ *
 * Day summary — stats + section → type tree
 * ------------------------------------------------------------------ */

export type TypeRow = {
  questionType: QuestionTypeKey;
  attempted: number;
  correct: number;
  /** Objective questions only — writing/speaking are graded by band. */
  graded: number;
  accuracy: number | null;
  /** Mean band for AI-scored types. */
  avgBand: number | null;
  /** AI-scored answers a scorer can still band (excludes no-speech / blank). */
  pending: number;
};

export type SectionRow = {
  section: SectionKey;
  attempted: number;
  correct: number;
  graded: number;
  accuracy: number | null;
  types: TypeRow[];
};

export type DaySummary = {
  date: string;
  attempted: number;
  correct: number;
  graded: number;
  accuracy: number | null;
  sections: SectionRow[];
};

export async function getDaySummary(date: string, tzOffsetMinutes: number): Promise<DaySummary> {
  const user = await requireUser();
  const { start, end } = dayBounds(date, tzOffsetMinutes);

  const inDay = and(
    eq(userResponses.userId, user.id),
    gte(userResponses.createdAt, start),
    lt(userResponses.createdAt, end),
  );

  const rows = await db
    .select({
      section: userResponses.section,
      questionType: userResponses.questionType,
      attempted: count(),
      correct: sql<number>`count(*) filter (where ${userResponses.isCorrect} = true)`,
      graded: sql<number>`count(*) filter (where ${userResponses.isCorrect} is not null)`,
      avgBand: sql<number | null>`avg(${userResponses.band})`,
      pending: sql<number>`count(*) filter (where ${userResponses.band} is null and ${scorableResponse})`,
    })
    .from(userResponses)
    .where(inDay)
    .groupBy(userResponses.section, userResponses.questionType)
    // A ceiling, not paging. The grouping already collapses a day to at most
    // one row per (section, type) — about 40 — so this can only ever bite if
    // something has gone wrong upstream, and then it fails cheaply instead of
    // streaming an unbounded result into memory.
    .limit(MAX_GROUPED_ROWS);

  const bySection = new Map<SectionKey, TypeRow[]>();
  let attempted = 0;
  let correct = 0;
  let graded = 0;

  for (const r of rows) {
    const a = Number(r.attempted);
    const c = Number(r.correct);
    const g = Number(r.graded);
    attempted += a;
    correct += c;
    graded += g;

    const list = bySection.get(r.section as SectionKey) ?? [];
    list.push({
      questionType: r.questionType as QuestionTypeKey,
      attempted: a,
      correct: c,
      graded: g,
      accuracy: g > 0 ? Math.round((c / g) * 100) : null,
      avgBand: r.avgBand === null ? null : Number(r.avgBand),
      pending: Number(r.pending),
    });
    bySection.set(r.section as SectionKey, list);
  }

  const sections: SectionRow[] = [...bySection.entries()].map(([section, types]) => {
    const a = types.reduce((n, t) => n + t.attempted, 0);
    const c = types.reduce((n, t) => n + t.correct, 0);
    const g = types.reduce((n, t) => n + t.graded, 0);
    return {
      section,
      attempted: a,
      correct: c,
      graded: g,
      accuracy: g > 0 ? Math.round((c / g) * 100) : null,
      types,
    };
  });

  return {
    date,
    attempted,
    correct,
    graded,
    accuracy: graded > 0 ? Math.round((correct / graded) * 100) : null,
    sections,
  };
}

/* ------------------------------------------------------------------ *
 * Attempts for one (day, type)
 *
 * One row per *attempt* (one submit of a set), not per question — see
 * `rollUpAttempts` in src/lib/attempts.ts, which every attempt list shares.
 * ------------------------------------------------------------------ */

/** One day's attempts at one task type, in the order they were sat. */
export async function getAttempts(
  date: string,
  tzOffsetMinutes: number,
  section: SectionKey,
  questionType: QuestionTypeKey,
): Promise<AttemptRow[]> {
  const user = await requireUser();
  const { start, end } = dayBounds(date, tzOffsetMinutes);

  return rollUpAttempts(
    and(
      eq(userResponses.userId, user.id),
      gte(userResponses.createdAt, start),
      lt(userResponses.createdAt, end),
      eq(userResponses.section, section),
      eq(userResponses.questionType, questionType),
    ),
    // Chronological: a day reads forwards. The cap is a backstop, not paging —
    // a candidate cannot realistically sit this many in a day, and without it a
    // runaway could render an unbounded list.
    { newestFirst: false, limit: MAX_ATTEMPTS_PER_DAY },
  );
}

/* ------------------------------------------------------------------ *
 * One attempt in full — question, your answer, the correct answer, score
 * ------------------------------------------------------------------ */

/** Every question answered in one submit, in exam order. */
export async function getAttemptDetail(attemptId: string): Promise<AttemptDetail | null> {
  const user = await requireUser();
  return loadAttemptFor(user.id, attemptId, { withPassage: true, viewer: "owner" });
}

/** Most recent day with any activity — where History opens by default. */
export async function getLatestActiveDate(tzOffsetMinutes: number): Promise<string | null> {
  const user = await requireUser();
  const [row] = await db
    .select({
      day: sql<string>`to_char((${userResponses.createdAt} - make_interval(mins => ${tzOffsetMinutes}))::date, 'YYYY-MM-DD')`,
    })
    .from(userResponses)
    .where(eq(userResponses.userId, user.id))
    .orderBy(desc(userResponses.createdAt))
    .limit(1);
  return row?.day ?? null;
}

/* ------------------------------------------------------------------ *
 * Recent attempts — the in-player history panel
 *
 * The day-scoped pair above answers "what did I do on Tuesday". Mid-practice
 * the question is a different one — "how did I do at THIS before" — and the
 * answer must not depend on the candidate having practised today. So these are
 * scoped by what is on screen and bounded by a count, not a day.
 *
 * "This" is the set: the passage, the recording, the task or the topic in front
 * of them. Scoped to the type instead, the panel opened on Recording 48 and
 * listed four other recordings — the candidate then had to read five set titles
 * to find out whether the one they are sitting had ever been sat before, which
 * is the single fact they opened it for. The whole type is still one click away
 * in the footer, at /history.
 * ------------------------------------------------------------------ */

/** Ceiling on the panel, whatever the caller asks for. */
const MAX_RECENT_ATTEMPTS = 30;

/** Cheap shape check: the panel's key is a uuid for sets but an exam number for
 *  section documents, and handing Postgres the latter is a 22P02, not a miss. */

/** Both panel lists take the same cap, so neither can be talked past it. */
function panelLimit(limit: number): number {
  return Math.min(Math.max(limit, 1), MAX_RECENT_ATTEMPTS);
}

/**
 * Every past attempt at the set on screen.
 *
 * `set_id` alone identifies it — it is a uuid from `question_sets` or from
 * `practice_sections`, and the two tables cannot collide — so the section and
 * the type would be redundant filters. Paired with the user it also lands on
 * `user_responses_user_set_idx` rather than scanning a candidate's history.
 */
export async function getSetAttempts(setId: string, limit = 12): Promise<AttemptRow[]> {
  const user = await requireUser();
  if (!isUuid(setId)) return [];

  return rollUpAttempts(
    and(eq(userResponses.userId, user.id), eq(userResponses.setId, setId)),
    // Most recent first — the panel opens on what you just did.
    { newestFirst: true, limit: panelLimit(limit) },
  );
}

/**
 * Every past attempt at one task type, whatever the set.
 *
 * The fallback for a player with no set on screen — there is nothing narrower
 * to ask about then, and an empty panel would be a worse answer than a wider
 * one.
 */
export async function getRecentAttempts(
  section: SectionKey,
  questionType: QuestionTypeKey,
  limit = 12,
): Promise<AttemptRow[]> {
  const user = await requireUser();

  return rollUpAttempts(
    and(
      eq(userResponses.userId, user.id),
      eq(userResponses.section, section),
      eq(userResponses.questionType, questionType),
    ),
    // Capped by a count rather than a day, since "how did I do at this before"
    // must not depend on having practised today.
    { newestFirst: true, limit: panelLimit(limit) },
  );
}

/**
 * One attempt for the panel: the answers and the marks, without the passage.
 *
 * The full review re-renders the reading passage, which is the largest thing
 * in an attempt by far and is already on screen behind the panel. Leaving it
 * out of the SELECT keeps a preview that is opened casually, several times a
 * session, from reading and shipping prose the panel never draws.
 * `/history/[id]` still calls getAttemptDetail and gets the whole thing.
 */
export async function getAttemptPreview(attemptId: string): Promise<AttemptDetail | null> {
  const user = await requireUser();
  return loadAttemptFor(user.id, attemptId, { withPassage: false, viewer: "owner" });
}

/* ------------------------------------------------------------------ *
 * Every past answer to ONE question — the sequential-speaking panel
 *
 * Speaking Parts 1 and 3 are an interview: the set is a TOPIC and the unit a
 * candidate works on is a single question inside it. So "how did I do at this
 * before", asked while looking at "Do you work or study?", means that question
 * — not the last dozen sittings of the whole topic, where the answer being
 * asked about is one of seven recordings buried inside each row.
 *
 * The attempt-shaped list above stays for everything else, where the attempt
 * genuinely IS the unit: a reading passage is answered, and marked, as one.
 * ------------------------------------------------------------------ */

/** Ceiling on the per-question panel, whatever the caller asks for. */
const MAX_QUESTION_ANSWERS = 30;

/** One past answer to one question. */
export type QuestionAnswerRow = {
  responseId: string;
  /** Its attempt, so the full review is still one click away. */
  attemptId: string;
  createdAt: Date;
  isCorrect: boolean | null;
  band: number | null;
  response: unknown;
  /** App-relative playback path, never the stored `s3://` location. */
  audioUrl: string | null;
  transcript: string | null;
  aiFeedback: unknown;
};

export type QuestionHistory = {
  questionId: string;
  questionType: QuestionTypeKey;
  prompt: string | null;
  content: unknown;
  correctAnswer: unknown;
  /** The set's layout, so the answers render as they did on screen. */
  layout: SetLayout | null;
  answers: QuestionAnswerRow[];
};

export async function getQuestionAnswers(
  questionId: string,
  limit = 12,
): Promise<QuestionHistory | null> {
  const user = await requireUser();
  if (!isUuid(questionId)) return null;

  /**
   * The question ONCE, the answers separately.
   *
   * Prompt, content and answer key are properties of the question, not of an
   * attempt at it — joining them onto the responses would ship the same three
   * columns back a dozen times to render one heading.
   */
  const [q] = await db
    .select({
      id: questions.id,
      questionType: questions.questionType,
      prompt: questions.prompt,
      content: questions.content,
      correctAnswer: questions.correctAnswer,
      // Left-joined: a question outlives nothing here, but the column lives on
      // the set and speaking sets have no layout at all.
      layout: questionSets.layout,
    })
    .from(questions)
    .leftJoin(questionSets, eq(questions.setId, questionSets.id))
    .where(eq(questions.id, questionId))
    .limit(1);

  if (!q) return null;

  const rows = await db
    .select({
      responseId: userResponses.id,
      attemptId: userResponses.attemptId,
      createdAt: userResponses.createdAt,
      isCorrect: userResponses.isCorrect,
      band: userResponses.band,
      response: userResponses.response,
      audioUrl: userResponses.audioUrl,
      transcript: userResponses.transcript,
      aiFeedback: userResponses.aiFeedback,
    })
    .from(userResponses)
    // Scoped to the owner first — a question id is public content, so this
    // filter is the only thing standing between it and someone else's answers.
    .where(and(eq(userResponses.userId, user.id), eq(userResponses.questionId, questionId)))
    // Newest first: the panel opens on the answer just given.
    .orderBy(desc(userResponses.createdAt))
    .limit(Math.min(Math.max(limit, 1), MAX_QUESTION_ANSWERS));

  return {
    questionId: q.id,
    questionType: q.questionType as QuestionTypeKey,
    prompt: q.prompt,
    content: safeQuestionContent(q.id, q.content),
    correctAnswer: q.correctAnswer,
    layout: (q.layout as SetLayout | null) ?? null,
    answers: rows.map((r) => ({
      responseId: r.responseId,
      attemptId: r.attemptId,
      createdAt: r.createdAt,
      isCorrect: r.isCorrect,
      band: r.band === null ? null : Number(r.band),
      // Both without the stored `s3://bucket/<prefix>/<userId>/<uuid>.wav` — the
      // payload carries it too (see src/lib/record-viewer.ts) — and playback goes
      // through OUR gated path, for the reason set out in loadAttemptFor.
      response: responseFor(r.response),
      audioUrl: mediaUrl.recording(r.responseId, r.audioUrl),
      transcript: r.transcript,
      aiFeedback: r.aiFeedback,
    })),
  };
}
