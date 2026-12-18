"use client";

import { useState, useTransition } from "react";
import { ArrowRight, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { checkOwnEssay, type OwnWritingResult } from "@/app/actions/writing";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AttemptAnswers } from "@/components/history/attempt-answers";
import { PlanBlockDialog } from "@/components/practice/plan-block-dialog";
import { QuestionInput, type RenderQuestion } from "@/components/practice/renderers/question-input";
import type { Answer } from "@/lib/question-content";
import type { PlanBlock } from "@/lib/plans";

/** The editor's view of the task: a Task 2 essay, 250-word minimum. */
const ESSAY: RenderQuestion = {
  id: "own-essay",
  number: 1,
  questionType: "writing_task2",
  prompt: null,
  content: null,
  wordLimitMin: 250,
  prepSeconds: null,
  speakSeconds: null,
};

type Scored = Extract<OwnWritingResult, { band: number }>;

/**
 * "Check your own essay": the candidate brings a Task 2 question and their
 * essay, and the AI examiner marks it on the spot. Nothing is saved: the report
 * lives on this page only, so a note says so and "Check another essay" clears it.
 */
export function OwnWritingCheck() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<PlanBlock | null>(null);
  const [scored, setScored] = useState<Scored | null>(null);
  const [pending, startTransition] = useTransition();

  const locked = pending || scored !== null;

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const res = await checkOwnEssay({
        question,
        text: typeof answer?.text === "string" ? answer.text : "",
      });
      if ("band" in res) setScored(res);
      else if ("error" in res) setError(res.error);
      else if (res.blocked) setBlocked(res);
    });
  };

  const reset = () => {
    setScored(null);
    setQuestion("");
    setAnswer(undefined);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="own-question" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
          1 · The essay question
        </label>
        <Textarea
          id="own-question"
          rows={4}
          maxLength={2000}
          disabled={locked}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Some people believe that university education should be free for everyone. To what extent do you agree or disagree?"
          className="resize-y leading-relaxed"
        />
      </div>

      {/* The same editor as every Writing task: word count, cap, no spellcheck. */}
      {!scored && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">2 · Your essay</p>
          <QuestionInput
            question={ESSAY}
            value={answer}
            disabled={locked}
            state="idle"
            options={null}
            onChange={setAnswer}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {!scored ? (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="text-xs text-ink-muted">
            {pending ? "The examiner is reading your essay: this takes about 20 seconds." : "Marked on the four official Task 2 criteria."}
          </span>
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            {pending ? "Marking…" : "Check my essay"}
            {!pending && <ArrowRight className="size-4" />}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-paper-sunken p-5">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                <Sparkles className="size-5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">AI examiner feedback</p>
                <p className="display text-2xl">Band {scored.band.toFixed(1)}</p>
                <p className="text-sm text-ink-muted">Not saved: this report is only on this page.</p>
              </div>
            </div>
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="size-4" />
              Check another essay
            </Button>
          </div>

          <AttemptAnswers
            questionType="writing_task2"
            content={null}
            correctAnswer={null}
            response={{ text: scored.text }}
            layout={null}
            gapNumber={null}
            isCorrect={null}
            transcript={null}
            audioUrl={null}
            aiFeedback={scored.feedback}
          />
        </div>
      )}

      <PlanBlockDialog block={blocked} onClose={() => setBlocked(null)} />
    </div>
  );
}
