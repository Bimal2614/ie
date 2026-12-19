import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  mockTests,
  mockTestSections,
  mockTestSessions,
  mockTestAnswers,
  mockTestResults,
} from "@/db/schema";
import { SECTION_ORDER, type QuestionTypeKey, type SectionKey } from "@/lib/ielts";
import { answerKey, shiftLayoutGaps, type SetLayout } from "@/lib/question-content";
import { openMockModule } from "@/lib/mock-tests";
import { mediaUrl } from "@/lib/media-urls";
import { feedbackFor, responseFor, type RecordViewer } from "@/lib/record-viewer";
import { isUuid } from "@/lib/uuid";
import { scorableMockAnswer } from "@/lib/scoring/pending";

/**
 * A finished mock sitting's report and its per-module drill-down, read by user
 * id.
 *
 * Out of src/app/actions/mock.ts for the same reason src/lib/attempts.ts is out
 * of the history actions: these take the user id as given, and an export of a
 * "use server" module that did that would be an endpoint for reading anybody's
 * mock. The candidate's actions pass `requireUser().id`; the admin console and
 * the partner panel pass the student they have already proved they may see.
 */

/** A module's marks as `section_breakdown` stores them — written at hand-in. */
export type MockTally = { correct: number; total: number };


export type MockReviewItem = {
  key: string;
  /** The number printed on the paper's answer sheet. */
  number: number;
  prompt: string | null;
  content: unknown;
  correctAnswer: unknown;
  explanation: string | null;
  response: unknown;
  isCorrect: boolean | null;
  marks: number;
  earned: number;
  band: string | null;
  aiFeedback: unknown;
  timeSpentSec: number | null;
  /**
   * The candidate's own recording, as an app-relative playback path — never the
   * `s3://` location. Review of a speaking answer without the audio is a band
   * with nothing behind it.
   */
  audioUrl: string | null;
  /** What the scorer heard. Explains a band the candidate will not recognise. */
  transcript: string | null;
};

export type MockReviewPart = {
  sectionId: string;
  partNumber: number;
  title: string;
  instructions: string | null;
  questionType: QuestionTypeKey;
  passageText: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  layout: SetLayout | null;
  startNumber: number;
  items: MockReviewItem[];
};

export type MockSectionReview = {
  section: SectionKey;
  parts: MockReviewPart[];
};

/**
 * One module of a finished sitting, with the candidate's answers and verdicts.
 *
 * The answer key is read from the content, not frozen into the answer row: the
 * paper is a fixed definition, so the key that marked it is the key that is still
 * there. Owner-scoped; unanswered items are included so a review shows what was
 * left blank rather than quietly omitting it.
 *
 * `viewer` decides what of each answer is sent: see src/lib/record-viewer.ts.
 */
export async function mockSectionReviewFor(
  userId: string,
  sessionId: string,
  section: SectionKey,
  viewer: RecordViewer,
): Promise<MockSectionReview | null> {
  // Both arrive from a client through a server action. A non-uuid session id
  // reaching a `uuid` column, or a section outside the enum, is a Postgres cast
  // error served as a 500; neither can name a real module, so neither has one.
  if (!isUuid(sessionId) || !SECTION_ORDER.includes(section)) return null;

  const [session] = await db
    .select({ id: mockTestSessions.id, mockTestId: mockTestSessions.mockTestId })
    .from(mockTestSessions)
    .where(and(eq(mockTestSessions.id, sessionId), eq(mockTestSessions.userId, userId)))
    .limit(1);
  if (!session) return null;

  const parts = await openMockModule(session.mockTestId, section);
  if (parts.length === 0) return null;

  const answered = await db
    .select()
    .from(mockTestAnswers)
    .where(and(eq(mockTestAnswers.sessionId, sessionId), eq(mockTestAnswers.section, section)))
    .orderBy(asc(mockTestAnswers.sheetNumber));

  const byItem = new Map(answered.map((a) => [answerKey(a.sectionId, a.sheetNumber), a]));

  return {
    section,
    parts: parts.flatMap((part) =>
      (part.questions?.groups ?? []).map((group) => ({
        sectionId: part.sectionId,
        partNumber: part.partNumber,
        title: part.title,
        instructions: group.instruction ?? part.instructions,
        questionType: group.questionType as QuestionTypeKey,
        passageText: part.passageText,
        audioUrl: part.audioUrl,
        imageUrl: part.imageUrl,
        // Shifted, because `item.number` below is the SHEET number: a layout
        // still saying `[[1]]` would bind its gap to the wrong item on any
        // module whose parts were renumbered.
        layout: shiftLayoutGaps(group.layout, part.numberOffset),
        startNumber: group.from + part.numberOffset,
        items: group.items.map((item) => {
          const number = item.n + part.numberOffset;
          const a = byItem.get(answerKey(part.sectionId, number));
          const marks = item.marks ?? 1;
          return {
            key: answerKey(part.sectionId, number),
            number,
            prompt: item.prompt ?? null,
            content:
              item.options || item.cueCard
                ? {
                    ...(item.options ? { options: item.options, selectCount: item.selectCount } : {}),
                    ...(item.cueCard ? { cueCard: item.cueCard } : {}),
                  }
                : null,
            correctAnswer: item.answer ?? null,
            explanation: item.explanation ?? null,
            response: a ? responseFor(a.response) : null,
            isCorrect: a?.isCorrect ?? null,
            marks,
            earned: a?.rawScore ?? 0,
            band: a?.band ?? null,
            aiFeedback: a ? feedbackFor(a.aiFeedback, viewer) : null,
            timeSpentSec: a?.timeSpentSec ?? null,
            // Keyed by the ANSWER row, not the item: the route re-checks that
            // this recording belongs to the caller before presigning it.
            audioUrl: a ? mediaUrl.recording(a.id, a.audioUrl) : null,
            transcript: a?.transcript ?? null,
          };
        }),
      })),
    ),
  };
}

export type MockResultData = {
  sessionId: string;
  mockTestId: string | null;
  title: string | null;
  module: "academic" | "general";
  completedAt: Date | null;
  overallBand: string | null;
  bands: {
    section: SectionKey;
    band: string | null;
    raw: number | null;
    total: number | null;
    /**
     * Writing and Speaking only: how much of the module was actually answered.
     *
     * A band from these two is a mean over everything the paper asked, with an
     * unanswered question counting as zero — so coverage is most of the
     * explanation for a low one, and without it a candidate has no way to tell a
     * weak performance from a half-finished module (or from a recorder of ours
     * that failed). Null for Listening and Reading, which report marks instead.
     */
    answered: number | null;
    asked: number | null;
    /**
     * Writing and Speaking only: answers a scorer can still produce a band for.
     * 0 with no module band means nothing is coming — every recording held no
     * speech or never arrived — so the report must say that, not "awaiting".
     */
    pending: number | null;
  }[];
};

/** The report for one completed sitting, or null when this user has none. */
export async function mockResultFor(
  userId: string,
  sessionId: string,
): Promise<MockResultData | null> {
  if (!isUuid(sessionId)) return null;

  const [row] = await db
    .select({
      r: mockTestResults,
      completedAt: mockTestSessions.completedAt,
      title: mockTests.title,
    })
    .from(mockTestResults)
    .innerJoin(mockTestSessions, eq(mockTestResults.sessionId, mockTestSessions.id))
    .leftJoin(mockTests, eq(mockTestSessions.mockTestId, mockTests.id))
    .where(and(eq(mockTestResults.sessionId, sessionId), eq(mockTestResults.userId, userId)))
    .limit(1);
  if (!row) return null;

  const breakdown = (row.r.sectionBreakdown ?? {}) as Record<string, MockTally>;
  const totalOf = (s: SectionKey) => breakdown[s]?.total ?? null;

  // What the paper asked in each AI-scored module, and how much of it came back
  // with a band. Two grouped counts, not a per-question load.
  const [asked, answered] = await Promise.all([
    db
      .select({
        section: mockTestSections.section,
        n: sql<number>`coalesce(sum(${mockTestSections.totalQuestions}), 0)::int`,
      })
      .from(mockTestSections)
      .innerJoin(mockTestSessions, eq(mockTestSessions.mockTestId, mockTestSections.mockTestId))
      .where(
        and(
          eq(mockTestSessions.id, sessionId),
          inArray(mockTestSections.section, ["writing", "speaking"]),
        ),
      )
      .groupBy(mockTestSections.section),
    db
      .select({
        section: mockTestAnswers.section,
        n: sql<number>`count(*) filter (where ${mockTestAnswers.band} is not null)::int`,
        pending: sql<number>`count(*) filter (where ${mockTestAnswers.band} is null and ${scorableMockAnswer})::int`,
      })
      .from(mockTestAnswers)
      .where(
        and(
          eq(mockTestAnswers.sessionId, sessionId),
          inArray(mockTestAnswers.section, ["writing", "speaking"]),
        ),
      )
      .groupBy(mockTestAnswers.section),
  ]);

  const askedBy = new Map(asked.map((a) => [a.section, Number(a.n)]));
  const answeredBy = new Map(answered.map((a) => [a.section, Number(a.n)]));
  const pendingBy = new Map(answered.map((a) => [a.section, Number(a.pending)]));
  const coverage = (sec: "writing" | "speaking") => ({
    answered: answeredBy.get(sec) ?? 0,
    asked: askedBy.get(sec) ?? null,
    pending: pendingBy.get(sec) ?? 0,
  });

  return {
    sessionId: row.r.sessionId,
    mockTestId: row.r.mockTestId,
    title: row.title,
    module: row.r.module,
    completedAt: row.completedAt,
    overallBand: row.r.overallBand,
    bands: [
      {
        section: "listening",
        band: row.r.listeningBand,
        raw: row.r.listeningRaw,
        total: totalOf("listening"),
        answered: null,
        pending: null,
        asked: null,
      },
      {
        section: "reading",
        band: row.r.readingBand,
        raw: row.r.readingRaw,
        total: totalOf("reading"),
        answered: null,
        pending: null,
        asked: null,
      },
      { section: "writing", band: row.r.writingBand, raw: null, total: null, ...coverage("writing") },
      { section: "speaking", band: row.r.speakingBand, raw: null, total: null, ...coverage("speaking") },
    ],
  };
}
