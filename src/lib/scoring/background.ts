import "server-only";

import { after } from "next/server";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { mockTestAnswers, userResponses } from "@/db/schema";
import { tryConsumeAi } from "@/lib/security/rate-guard";
import { userMayUseAiScoring } from "@/lib/security/plan-guard";
import { scoreAttemptSpeakingFor, scoreAttemptWritingFor } from "./score-attempt";
import {
  publishMockBands,
  scoreMockSpeakingAnswerFor,
  scoreMockSpeakingFor,
  scoreMockWritingFor,
} from "./score-mock";
import { alert } from "@/lib/monitoring/alert";

/**
 * Kick off AI band scoring for an attempt AFTER the response has been sent.
 *
 * WHY `after()` AND NOT THE BROWSER. Scoring used to be fired from the client
 * once submit returned. That meant a candidate who closed the tab — or lost
 * signal, or hit a flaky network on the way back — had their answers saved and
 * silently never scored, with the UI already telling them a band was coming.
 * `after()` runs the work in the same server request, once the response is out:
 * the submit still returns immediately, and the scoring no longer depends on a
 * browser staying alive to ask for it.
 *
 * WHY IT CAN'T JUST RUN INLINE. A speaking call is ~15s (a full long turn ~40s)
 * and a writing grade a few seconds; a seven-question Part 1 would hold the submit
 * open for minutes.
 * Rows land with band=null and the UI renders "awaiting score" until this fills
 * them in.
 *
 * DURATION CAVEAT: `after()` is bounded by the route's max duration, so a very
 * large batch can still be cut off mid-way. Both scorers are idempotent, so
 * whatever didn't finish is simply picked up by the next run — this is exactly
 * why the retry path has to stay.
 */

/** Only these two are AI-scored; the rest are keyed and graded at submit. */
const AI_SECTIONS = ["writing", "speaking"] as const;

export function scheduleAttemptScoring(userId: string, attemptId: string): void {
  after(async () => {
    try {
      // Cheap indexed pre-check. The rate guard must not be spent on an attempt
      // with nothing subjective in it — a reading paper would otherwise burn a
      // day's AI quota submitting passages.
      const pending = await db
        .select({ section: userResponses.section })
        .from(userResponses)
        .where(
          and(
            eq(userResponses.attemptId, attemptId),
            eq(userResponses.userId, userId),
            isNull(userResponses.band),
            inArray(userResponses.section, [...AI_SECTIONS]),
          ),
        );
      if (pending.length === 0) return;

      // The last check before money is spent. The submit that scheduled this
      // was already gated, but this callback outlives its request: a plan can
      // lapse in between, and a row written while entitled must not pull a
      // scoring call afterwards. Reads the tier from the row, since there is no
      // session here. Rows stay band-less, exactly as an outage leaves them.
      if (!(await userMayUseAiScoring(userId, attemptId))) {
        console.warn(`[scoring] skipped attempt=${attemptId} reason=plan_has_no_ai_scoring`);
        return;
      }

      const sections = new Set(pending.map((p) => p.section));
      // No allowance left: leave the rows band-less exactly as an outage would,
      // for the sweeper to pick up once the window rolls over.
      if (!(await tryConsumeAi(userId)).allowed) {
        console.warn(`[scoring] skipped attempt=${attemptId} reason=ai_allowance_spent`);
        return;
      }

      // Sequential, not parallel: they share one per-account AI budget, and a
      // writing grade finishing first is worth more than both landing together.
      if (sections.has("writing")) await scoreAttemptWritingFor(userId, attemptId);
      if (sections.has("speaking")) await scoreAttemptSpeakingFor(userId, attemptId);
    } catch (e) {
      // An outage must never surface as a failed submit — the answers are
      // already saved, and the sweeper re-runs this.
      console.error("[scoring] background run failed", { attemptId, error: e });
      await alert({ source: "scoring", title: "Practice scoring run crashed", error: e, context: { attemptId } });
    }
  });
}

/**
 * The same thing for a finished mock sitting.
 *
 * WHY THIS EXISTS. Mock scoring used to be fired by a component on the report
 * page, because `finishMock` redirects and the player never gets a chance to
 * trigger anything. That is the exact failure the practice path was moved off:
 * hand the paper in, close the tab before the report renders, and the Writing
 * and Speaking bands were never computed at all — while the report promised
 * them. `after()` reaches the same code with no browser involved; the trigger on
 * the report stays as the fastest way to refresh a band, not the only way to
 * earn one.
 *
 * Same duration caveat as above: a full Speaking module is a long batch, so what
 * this cannot finish is left band-less for the sweeper cron (/api/cron/scoring).
 */
export function scheduleMockScoring(userId: string, sessionId: string): void {
  after(async () => {
    try {
      // Cheap indexed pre-check on (session_id, section): never spend the AI
      // rate-limit token on a sitting whose subjective answers are already done.
      const pending = await db
        .select({ section: mockTestAnswers.section })
        .from(mockTestAnswers)
        .where(
          and(
            eq(mockTestAnswers.sessionId, sessionId),
            isNull(mockTestAnswers.band),
            inArray(mockTestAnswers.section, [...AI_SECTIONS]),
          ),
        );
      // NOTHING TO SCORE IS NOT NOTHING TO DO. Takes are marked as they are
      // given (see scoreMockSpeakingAnswerFor), so a module often arrives here
      // already complete — and returning without publishing is how a
      // fully-marked module ends up with no band on the report. Publishing
      // spends no provider call and no budget token, so it comes before the plan
      // and allowance checks: `pending` also counts silent answers and blank
      // tasks, and a spent allowance must not withhold a band already earned.
      await publishMockBands(sessionId);
      if (pending.length === 0) return;

      // The last check before money is spent — this callback outlives the
      // request that scheduled it, and a plan can lapse in between.
      if (!(await userMayUseAiScoring(userId))) return;

      const sections = new Set(pending.map((p) => p.section));
      if (!(await tryConsumeAi(userId)).allowed) return;

      // Writing first, for the same reason as the practice path: they share one
      // per-account budget, and a Writing band landing early is worth more than
      // both landing together.
      if (sections.has("writing")) await scoreMockWritingFor(userId, sessionId);
      if (sections.has("speaking")) await scoreMockSpeakingFor(userId, sessionId);
    } catch (e) {
      console.error("[scoring] background mock run failed", { sessionId, error: e });
      await alert({ source: "scoring", title: "Mock scoring run crashed", error: e, context: { sessionId } });
    }
  });
}

/**
 * Mark ONE speaking answer after the response has gone out.
 *
 * The live path's half of `scheduleMockScoring`: same `after()` reasoning, same
 * last-moment plan and budget checks, one answer instead of a module. Called as
 * each take lands during a Speaking module — see `recordMockSpeakingTake` — so
 * the provider gets one call a minute rather than eleven at once, and the report
 * is already marked by the time the paper is handed in.
 *
 * FAILING HERE COSTS NOTHING. The answer keeps its null band, the sweeper cron
 * has it in the queue, and the batch run at hand-in would pick it up before that.
 * This is an optimisation of WHEN marking happens, never the only chance at it.
 */
export function scheduleMockAnswerScoring(userId: string, answerId: string): void {
  after(async () => {
    try {
      // This callback outlives the request that scheduled it, and a plan can
      // lapse in between.
      if (!(await userMayUseAiScoring(userId))) return;
      if (!(await tryConsumeAi(userId)).allowed) return;
      await scoreMockSpeakingAnswerFor(userId, answerId);
    } catch (e) {
      console.error(`[scoring] background mock answer failed answer=${answerId}`, e);
      await alert({ source: "scoring", title: "Live mock speaking scoring crashed", error: e, context: { answerId } });
    }
  });
}
