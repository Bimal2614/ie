import "server-only";

import { asc, count, desc, eq, and, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { userResponses, questions, questionSets, practiceSections } from "@/db/schema";
import type { SectionKey, QuestionTypeKey } from "@/lib/ielts";
import type { SetLayout, QuestionGroup, QuestionItem } from "@/lib/question-content";
import { mediaUrl, safeQuestionContent } from "@/lib/media-urls";
import { feedbackFor, responseFor, type RecordViewer } from "@/lib/record-viewer";
import { isUuid } from "@/lib/uuid";
import { scorableResponse } from "@/lib/scoring/pending";

/**
 * A candidate's practice attempts, read by user id.
 *
 * THIS FILE TAKES A USER ID AND ASKS NOTHING ELSE — the access check belongs to
 * the caller, exactly as in src/lib/student-progress.ts. It is not in
 * src/app/actions/history.ts for the reason that file's own comments keep
 * returning to: every export of a "use server" module is a callable endpoint,
 * so a loader there that took a user id would be an endpoint for reading
 * anybody's answers. The candidate's actions call these with `requireUser().id`;
 * the admin console and the partner panel call them with the student they have
 * already proved they may see.
 */

/**
 * One row per *attempt* (one submit of a set), not per question.
 *
 * A gap-backed set has no per-question prompt — the question text lives in the
 * shared table/summary — so listing rows individually showed the set title
 * repeated N times with nothing to tell them apart. "Table completion · 3/4
 * correct" is both the useful unit and the one candidates actually think in.
 */
export type AttemptRow = {
  attemptId: string;
  section: SectionKey;
  questionType: QuestionTypeKey;
  /** Which set it was — lets a caller mark the one already on screen. */
  setId: string | null;
  setTitle: string | null;
  questions: number;
  correct: number;
  graded: number;
  /** Mean band across AI-scored questions in the attempt, if any. */
  avgBand: number | null;
  /**
   * AI-scored answers still waiting for a band that a scorer CAN produce. Zero
   * with no band means the attempt is settled unscored (no speech in the
   * recording, no recording, nothing written), not "awaiting".
   */
  pending: number;
  /** Focus time across the attempt's answers; null when none was recorded. */
  timeSpentSec: number | null;
  createdAt: Date;
};

/**
 * ROLLED UP FIRST, TITLED SECOND — one statement, but two stages.
 *
 * Both attempt lists are this query with a different WHERE, so they are this
 * query. What differs between "everything I did on Tuesday" and "my last dozen
 * goes at table completion" is the filter, the direction and the ceiling —
 * nothing about how responses become attempts, or where an attempt's title
 * comes from.
 *
 * The two stages matter. Joining the set tables alongside the responses instead
 * puts the title lookup *inside* the aggregate: the planner does one
 * primary-key probe per ANSWER, so a 13-gap attempt pays 13 probes per table
 * for one title, and the group key grows text columns it then has to sort on.
 * Rolling up to attempts first and applying the LIMIT there means each join
 * runs at most `limit` times, whatever the history holds.
 *
 * `offset` is for the staff screens, which page through a whole history rather
 * than showing a bounded slice of it. Paging needs a total order, so ties on the
 * start time are broken by the attempt id — without it two attempts submitted in
 * the same millisecond could each appear on both pages, or on neither.
 */
export async function rollUpAttempts(
  where: SQL | undefined,
  { newestFirst, limit, offset = 0 }: { newestFirst: boolean; limit: number; offset?: number },
): Promise<AttemptRow[]> {
  const started = sql`min(${userResponses.createdAt})`;

  const attempts = db
    .select({
      attemptId: userResponses.attemptId,
      setId: userResponses.setId,
      section: userResponses.section,
      questionType: userResponses.questionType,
      /**
       * `attempt_`-PREFIXED ALIASES, DELIBERATELY.
       *
       * A real column of the subquery comes out qualified —
       * `"attempts"."set_id"` — but a SQL alias comes out bare, and the outer
       * query left-joins two set tables. `practice_sections` has a `questions`
       * column of its own, so a plain `questions` alias is genuinely ambiguous
       * and Postgres rejects the statement (42702). The prefix is what keeps
       * these five names the subquery's own, whatever columns those tables
       * grow later.
       */
      questions: count().as("attempt_questions"),
      correct: sql<number>`count(*) filter (where ${userResponses.isCorrect} = true)`.as(
        "attempt_correct",
      ),
      graded: sql<number>`count(*) filter (where ${userResponses.isCorrect} is not null)`.as(
        "attempt_graded",
      ),
      avgBand: sql<number | null>`avg(${userResponses.band})`.as("attempt_avg_band"),
      pending: sql<number>`count(*) filter (where ${userResponses.band} is null and ${scorableResponse})`.as(
        "attempt_pending",
      ),
      timeSpentSec: sql<number | null>`sum(${userResponses.timeSpentSec})`.as(
        "attempt_time_spent",
      ),
      createdAt: sql<Date>`${started}`.as("attempt_started_at"),
    })
    .from(userResponses)
    .where(where)
    // One submit is one set of one section, so grouping by the section as well
    // never splits an attempt — it only carries the section out. It cannot be
    // derived from the type afterwards: matching and completion types are asked
    // in both Listening and Reading.
    .groupBy(
      userResponses.attemptId,
      userResponses.setId,
      userResponses.section,
      userResponses.questionType,
    )
    .orderBy(
      newestFirst ? desc(started) : asc(started),
      newestFirst ? desc(userResponses.attemptId) : asc(userResponses.attemptId),
    )
    .limit(limit)
    .offset(offset)
    .as("attempts");

  const rows = await db
    .select({
      attemptId: attempts.attemptId,
      setId: attempts.setId,
      section: attempts.section,
      questionType: attempts.questionType,
      /**
       * BOTH SET TABLES, because `set_id` points at whichever one the attempt
       * came from: question practice writes a `question_sets` id, section
       * practice a `practice_sections` id. Asking only the first is why a
       * section-practice attempt used to be listed as "Untitled set" — its
       * title was in the other table all along.
       *
       * Left joins, and coalesced rather than picked: a response outlives the
       * set it came from, so history must not vanish when content is edited.
       */
      setTitle: sql<string | null>`coalesce(${questionSets.title}, ${practiceSections.title})`,
      questions: attempts.questions,
      correct: attempts.correct,
      graded: attempts.graded,
      avgBand: attempts.avgBand,
      pending: attempts.pending,
      timeSpentSec: attempts.timeSpentSec,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    // Primary-key lookups driven by the subquery's ≤ `limit` rows, so the pair
    // costs two probes per listed attempt, not two per answer.
    .leftJoin(questionSets, eq(attempts.setId, questionSets.id))
    .leftJoin(practiceSections, eq(attempts.setId, practiceSections.id))
    // A subquery's order is not carried through a join — it has to be said
    // again out here or the list comes back in whatever order the join emits.
    .orderBy(
      newestFirst ? desc(attempts.createdAt) : asc(attempts.createdAt),
      newestFirst ? desc(attempts.attemptId) : asc(attempts.attemptId),
    );

  return rows.map((r) => ({
    attemptId: r.attemptId,
    setId: r.setId,
    section: r.section as SectionKey,
    questionType: r.questionType as QuestionTypeKey,
    setTitle: r.setTitle,
    questions: Number(r.questions),
    correct: Number(r.correct),
    graded: Number(r.graded),
    avgBand: r.avgBand === null ? null : Number(r.avgBand),
    pending: Number(r.pending),
    timeSpentSec: r.timeSpentSec === null ? null : Number(r.timeSpentSec),
    createdAt: new Date(r.createdAt),
  }));
}

/** How many attempts `rollUpAttempts` would list for the same WHERE, unbounded. */
export async function countAttempts(where: SQL | undefined): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(distinct ${userResponses.attemptId})::int` })
    .from(userResponses)
    .where(where);
  return Number(row?.n ?? 0);
}

/* ------------------------------------------------------------------ *
 * One attempt in full — question, the answer, the correct answer, score
 * ------------------------------------------------------------------ */

/** One answered question within an attempt. */
export type AttemptItem = {
  responseId: string;
  /** Null once the question is deleted; review then falls back to a plain list. */
  questionId: string | null;
  /** Exam number, so a table's marks read Q23–Q26 as they did on screen. */
  number: number | null;
  isCorrect: boolean | null;
  /** A paired "Choose TWO letters" is one row worth two marks. */
  marks: number;
  band: string | null;
  rawScore: number | null;
  response: unknown;
  /**
   * App-relative playback path (`/api/practice/recording/<id>`), or null when
   * there is no recording. NEVER the `s3://` location — see the mapping below.
   */
  audioUrl: string | null;
  transcript: string | null;
  aiFeedback: unknown;
  /** Null when the question has since been deleted. */
  question: {
    prompt: string | null;
    content: unknown;
    correctAnswer: unknown;
    explanation: string | null;
    orderIndex: number;
    // Carried so review can re-render the question exactly as it was answered.
    wordLimitMin: number | null;
    prepSeconds: number | null;
    speakSeconds: number | null;
  } | null;
};

export type AttemptDetail = {
  attemptId: string;
  section: SectionKey;
  questionType: QuestionTypeKey;
  createdAt: Date;
  correct: number;
  graded: number;
  items: AttemptItem[];
  set: {
    id: string;
    title: string;
    instructions: string | null;
    passageText: string | null;
    audioUrl: string | null;
    imageUrl: string | null;
    layout: SetLayout | null;
    startNumber: number;
  } | null;
};

/**
 * Every question answered in one submit, in exam order — or null when this
 * user has no such attempt.
 *
 * `withPassage` is the difference between the full review and the in-player
 * preview, and it is a column in the SELECT rather than a `delete` on the way
 * out — a reading passage dropped after the fact has still crossed the wire
 * from Postgres and still sat in this process's memory.
 *
 * `viewer` decides what of each answer is sent: see src/lib/record-viewer.ts.
 * The caller names it, having proved it — this function cannot tell a partner
 * from the candidate, which is the point of taking the user id as given.
 */
export async function loadAttemptFor(
  userId: string,
  attemptId: string,
  { withPassage, viewer }: { withPassage: boolean; viewer: RecordViewer },
): Promise<AttemptDetail | null> {
  // Guarded HERE, not only in the pages, because the candidate's server actions
  // land here and every one of those can be posted any string at all. Unchecked
  // it reaches a `uuid` column and Postgres raises 22P02, which is served as a
  // 500. "No such attempt" is the honest answer to an id that cannot exist.
  if (!isUuid(attemptId)) return null;

  /**
   * THE SET IS FETCHED ONCE, NOT JOINED PER ROW.
   *
   * This used to left-join `question_sets` AND `practice_sections` and select
   * both whole rows alongside every response. But an attempt is one submit of
   * one set, so those were the SAME row repeated once per answer — and a
   * `practice_sections` row is ~7 KB, most of it the transcript and the answer
   * key jsonb. A 13-answer attempt moved 95 KB where 7 KB would do, and a
   * 40-mark paper closer to 290 KB. The joined values were only ever read off
   * `rows[0]`, never per row, so nothing needed them there.
   *
   * Both tables are still consulted because `set_id` points at whichever one the
   * attempt came from: question practice writes a `question_sets` id, section
   * practice a `practice_sections` id. Two primary-key lookups in parallel cost
   * far less than one repeated join.
   */
  const rows = await db
    .select({
      r: {
        id: userResponses.id,
        setId: userResponses.setId,
        questionNumber: userResponses.questionNumber,
        section: userResponses.section,
        questionType: userResponses.questionType,
        response: userResponses.response,
        audioUrl: userResponses.audioUrl,
        transcript: userResponses.transcript,
        isCorrect: userResponses.isCorrect,
        rawScore: userResponses.rawScore,
        band: userResponses.band,
        aiFeedback: userResponses.aiFeedback,
        createdAt: userResponses.createdAt,
      },
      // Per-row: each answer has its own question. Left-joined because
      // `question_id` is set null when content is deleted, and the attempt and
      // its score must survive that.
      q: {
        id: questions.id,
        prompt: questions.prompt,
        content: questions.content,
        correctAnswer: questions.correctAnswer,
        explanation: questions.explanation,
        orderIndex: questions.orderIndex,
        marks: questions.marks,
        wordLimitMin: questions.wordLimitMin,
        prepSeconds: questions.prepSeconds,
        speakSeconds: questions.speakSeconds,
      },
    })
    .from(userResponses)
    .leftJoin(questions, eq(userResponses.questionId, questions.id))
    // Scoped to the owner — an attempt id must never read across users.
    .where(and(eq(userResponses.attemptId, attemptId), eq(userResponses.userId, userId)))
    .orderBy(
      asc(questions.orderIndex),
      asc(userResponses.questionNumber),
      asc(userResponses.createdAt),
    );

  if (rows.length === 0) return null;

  const first = rows[0];
  const setId = first.r.setId;

  // Each resolves to its row or null independently, so the types stay simple —
  // a conditional that yields a tuple of nulls collapses to `never` in the
  // destructuring and every field read below fails to compile.
  const [s, ps] = await Promise.all([
    setId
      ? db
          .select({
            id: questionSets.id,
            title: questionSets.title,
            instructions: questionSets.instructions,
            passageText: withPassage ? questionSets.passageText : sql<string | null>`null`,
            audioUrl: questionSets.audioUrl,
            imageUrl: questionSets.imageUrl,
            layout: questionSets.layout,
            startNumber: questionSets.startNumber,
          })
          .from(questionSets)
          .where(eq(questionSets.id, setId))
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
    setId
      ? db
          .select({
            id: practiceSections.id,
            title: practiceSections.title,
            instructions: practiceSections.instructions,
            passageText: withPassage ? practiceSections.passageText : sql<string | null>`null`,
            audioUrl: practiceSections.audioUrl,
            imageUrl: practiceSections.imageUrl,
            startNumber: practiceSections.startNumber,
            // Needed to find which jsonb item each exam number answered. The
            // transcript is deliberately NOT selected: review renders the
            // answers, not the script.
            questions: practiceSections.questions,
          })
          .from(practiceSections)
          .where(eq(practiceSections.id, setId))
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  /** The jsonb item a section-practice row answered, plus the group holding it. */
  const sectionItem = (n: number | null) => {
    if (n === null || !ps?.questions?.groups) return null;
    for (const g of ps.questions.groups as QuestionGroup[]) {
      const item = g.items.find((i: QuestionItem) => i.n === n);
      if (item) return { group: g, item };
    }
    return null;
  };

  const items: AttemptItem[] = rows.map((row) => {
    // A narrowed left join returns an object of nulls rather than a null object,
    // so identity is what says whether a question row exists. Collapsing it to
    // `null` here is what lets TypeScript narrow the field reads below.
    const q = row.q && row.q.id != null ? row.q : null;
    const found = q ? null : sectionItem(row.r.questionNumber);
    const item = found?.item;
    return {
      responseId: row.r.id,
      questionId: q?.id ?? null,
      number:
        q && s && q.orderIndex != null ? s.startNumber + q.orderIndex : row.r.questionNumber,
      isCorrect: row.r.isCorrect,
      marks: q?.marks ?? item?.marks ?? 1,
      band: row.r.band,
      rawScore: row.r.rawScore,
      response: responseFor(row.r.response),
      // OUR path, not the stored s3:// location. The raw value is
      // `s3://bucket/<prefix>/<userId>/<uuid>.wav`, so returning it would
      // publish the bucket, the folder layout and a user id to the browser.
      // The route behind this re-checks ownership and mints a presigned URL per
      // request, so the client never holds anything durable.
      audioUrl: mediaUrl.recording(row.r.id, row.r.audioUrl),
      transcript: row.r.transcript,
      aiFeedback: feedbackFor(row.r.aiFeedback, viewer),
      question: q
        ? {
            prompt: q.prompt,
            content: safeQuestionContent(q.id, q.content),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            orderIndex: q.orderIndex,
            wordLimitMin: q.wordLimitMin,
            prepSeconds: q.prepSeconds,
            speakSeconds: q.speakSeconds,
          }
        : item
          ? {
              prompt: item.prompt ?? null,
              content: { n: item.n, options: item.options, selectCount: item.selectCount },
              correctAnswer: item.answer ?? null,
              explanation: item.explanation ?? null,
              orderIndex: item.n,
              wordLimitMin: item.wordLimitMin ?? null,
              prepSeconds: item.prepSeconds ?? null,
              speakSeconds: item.speakSeconds ?? null,
            }
          : null,
    };
  });

  // A section attempt spans the whole part, so it only has one layout to show
  // when every answered item came from the same group.
  const groups = new Set(
    rows.map((row) => sectionItem(row.q?.id != null ? null : row.r.questionNumber)?.group),
  );
  const soleGroup = groups.size === 1 ? [...groups][0] : undefined;

  return {
    attemptId,
    section: first.r.section as SectionKey,
    questionType: first.r.questionType as QuestionTypeKey,
    createdAt: rows.reduce(
      (min, row) => (row.r.createdAt < min ? row.r.createdAt : min),
      first.r.createdAt,
    ),
    // Marks, not rows — a paired MCQ is one row worth two of the paper's 40.
    correct: items.filter((i) => i.isCorrect === true).reduce((t, i) => t + i.marks, 0),
    graded: items.filter((i) => i.isCorrect !== null).reduce((t, i) => t + i.marks, 0),
    items,
    set: s
      ? {
          id: s.id,
          title: s.title,
          instructions: s.instructions,
          passageText: s.passageText,
      // OUR media path, never the stored s3:// value. Consumers only need this
      // to know a recording exists and to play it, and both are true of the
      // gated route — while the raw value would publish the bucket and key.
          audioUrl: mediaUrl.setAudio(s.id, s.audioUrl),
          imageUrl: mediaUrl.setImage(s.id, s.imageUrl),
          layout: (s.layout as SetLayout | null) ?? null,
          startNumber: s.startNumber,
        }
      : ps
        ? {
            id: ps.id,
            title: ps.title,
            instructions: ps.instructions,
            passageText: ps.passageText,
            // Section parts have their own gated resolver.
            audioUrl: mediaUrl.sectionAudio(ps.id, ps.audioUrl),
            imageUrl: mediaUrl.sectionImage(ps.id, ps.imageUrl),
            layout: (soleGroup?.layout as SetLayout | null) ?? null,
            startNumber: ps.startNumber,
          }
        : null,
  };
}
