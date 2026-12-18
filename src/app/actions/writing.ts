"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/dal";
import { countWords, truncateToWords, writingWordCap } from "@/lib/ielts";
import { db } from "@/db";
import { scoreWriting, type WritingScore } from "@/lib/writing/openai";
import { scoreAttemptWritingFor } from "@/lib/scoring/score-attempt";
import { guardGeneral, tryConsumeAi } from "@/lib/security/rate-guard";
import { checkAiScoring, checkPracticeAccess, creditsExhaustedBlock, needsAiCredit, type PlanBlock } from "@/lib/security/plan-guard";
import { attemptIsCreditFunded, refundAiCredit, spendAiCredit } from "@/lib/security/ai-credits";

/**
 * Retry Writing scoring for one attempt.
 *
 * Mirrors scoreAttemptSpeaking: the authoritative run is the background one at
 * submit (scheduleAttemptScoring), and this is the ask-again path for when that
 * couldn't finish. Idempotent — the scorer only touches rows with no band, so
 * calling it twice cannot double-charge the API.
 */
export async function scoreAttemptWriting(
  attemptId: string,
): Promise<{ scored: number; limited?: boolean; message?: string }> {
  const user = await requireUser();

  // Plan before rate limit: a tier that never had AI scoring should be told so,
  // not handed a throttle message about an allowance it does not have.
  const gate = checkAiScoring(user);
  // An attempt paid for with a free credit may be retried after the balance
  // reaches 0 — the credit bought its scoring when it was submitted.
  if (gate && !(await attemptIsCreditFunded(attemptId))) {
    return { scored: 0, limited: true, message: gate.message };
  }

  const budget = await tryConsumeAi(user.id);
  if (!budget.allowed) return { scored: 0, limited: true, message: budget.message };

  const { scored } = await scoreAttemptWritingFor(user.id, attemptId);
  return { scored };
}

/* ------------------------------------------------------------------ *
 * Check your own essay
 *
 * The candidate brings a Task 2 question (from a book, a class, a recent exam)
 * and their essay, and the AI examiner marks one against the other on the
 * spot. NOTHING IS STORED: no answer row, no History entry. The feedback goes
 * back in the response and is gone when they leave the page.
 *
 * It is still paid for like any AI score:
 *   - the plan gate: Writing must be open to the plan, or a free credit left;
 *   - a free credit is spent before the scorer is called (so two quick
 *     submits cannot share one) and refunded if the scorer fails;
 *   - the per-user AI rate limit (tryConsumeAi), plus the general guard.
 *
 * TASK 2 ONLY. Task 1 is marked against a chart, map or letter brief the
 * examiner would have to see, and the candidate cannot hand us that.
 * ------------------------------------------------------------------ */

const OWN_TASK_TYPE = "writing_task2" as const;
const OWN_QUESTION_MIN_CHARS = 20;
const OWN_QUESTION_MAX_CHARS = 2000;
/** The official floor: 20 words or fewer is Band 1 on every criterion. */
const OWN_ESSAY_MIN_WORDS = 20;

/** The examiner's report, in the shape the Writing feedback view reads. */
export type OwnEssayFeedback = {
  onTask: boolean;
  wordCount: number;
  gradedWordCount: number;
  overallFeedback: string;
  criteria: WritingScore["criteria"];
  corrections: WritingScore["corrections"];
  improvedExamples: WritingScore["improvedExamples"];
  nextSteps: string[];
  taskCompliance: WritingScore["taskCompliance"];
};

export type OwnWritingResult =
  | { band: number; text: string; feedback: OwnEssayFeedback }
  | { error: string }
  | PlanBlock;

export async function checkOwnEssay(input: { question: string; text: string }): Promise<OwnWritingResult> {
  const user = await requireUser();
  await guardGeneral(user.id);

  const question = String(input.question ?? "").trim();
  if (question.length < OWN_QUESTION_MIN_CHARS) {
    return { error: "Paste or type the full question, so the examiner knows what you were asked." };
  }
  if (question.length > OWN_QUESTION_MAX_CHARS) {
    return { error: `The question is too long: keep it under ${OWN_QUESTION_MAX_CHARS} characters.` };
  }

  // Cut to what is marked, exactly as the editor does; this is the backstop.
  const cap = writingWordCap(OWN_TASK_TYPE);
  const raw = String(input.text ?? "").trim();
  const text = countWords(raw) > cap ? truncateToWords(raw, cap) : raw;
  if (countWords(text) < OWN_ESSAY_MIN_WORDS) {
    return { error: `Write at least ${OWN_ESSAY_MIN_WORDS} words: anything shorter cannot be given a band.` };
  }

  // Plan first, then the rate limit: a plan without AI scoring is told so,
  // not handed a throttle message about an allowance it does not have.
  const gate = await checkPracticeAccess(user, ["writing"]);
  if (gate) return gate;

  const budget = await tryConsumeAi(user.id);
  if (!budget.allowed) return { error: budget.message };

  // A free account pays with a credit, spent up front under its own id.
  const spendId = needsAiCredit(user, ["writing"]) ? randomUUID() : null;
  if (spendId) {
    const left = await db.transaction((tx) => spendAiCredit(tx, user.id, spendId));
    if (left === null) return creditsExhaustedBlock();
  }

  const result = await scoreWriting({
    text,
    taskType: OWN_TASK_TYPE,
    module: user.targetModule,
    questionPrompt: question,
    wordMin: 250,
  });
  if (!result.ok) {
    if (spendId) await refundAiCredit(user.id, spendId);
    return {
      error: `We couldn't mark your essay just now. Please try again in a minute${spendId ? ": your credit was not used" : ""}.`,
    };
  }

  const s = result.score;
  // The page re-renders with the new credit count in the top bar.
  if (spendId) revalidatePath("/practice/check-writing");
  return {
    band: s.overall,
    text,
    feedback: {
      onTask: s.onTask,
      wordCount: s.wordCount,
      gradedWordCount: s.gradedWordCount,
      overallFeedback: s.overallFeedback,
      criteria: s.criteria,
      corrections: s.corrections,
      improvedExamples: s.improvedExamples,
      nextSteps: s.nextSteps,
      taskCompliance: s.taskCompliance,
    },
  };
}
