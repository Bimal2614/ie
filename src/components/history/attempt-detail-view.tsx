import { Check, X } from "lucide-react";
import type { AttemptDetail } from "@/lib/attempts";
import { practiceInstruction, QUESTION_TYPES, SECTIONS } from "@/lib/ielts";
import type { Answer } from "@/lib/question-content";
import type { PlayerSet, PlayerQuestion, PlayerResult } from "@/components/practice/set-body";
import { AttemptReview } from "@/components/history/attempt-review";
import { AttemptAnswers, type Responder } from "@/components/history/attempt-answers";
import { LocalTime } from "@/components/history/local-time";

/**
 * One practice attempt, reviewed in full: what was asked, the answers given,
 * the marks or the band, and the feedback.
 *
 * One screen for three readers. The candidate opens it from History
 * (/history/[id]); staff open a student's from the admin console, and a class
 * from the partner panel. Each page does its own access check and loads the
 * attempt with the viewer it proved (src/lib/attempts.ts strips what that
 * viewer may not see), then hands it here — so the review cannot drift between
 * what a student sees and what their teacher sees. The page owns everything
 * around it: the back link, and who the attempt belongs to.
 */

/**
 * Whether this attempt can be drawn at all. Every page calls it and 404s on
 * false.
 *
 * Defensive, and NOT a diagnosed cause — said plainly so nobody reads this as a
 * fixed bug. `section` and `question_type` are Postgres enums, and every one of
 * their values has an entry in SECTIONS/QUESTION_TYPES today, so these lookups
 * cannot currently miss. The guard is for the day a value is added to the enum
 * without a matching entry here: `meta.family` below would then be a
 * TypeError, i.e. a 500 on a row somebody is entitled to see.
 */
export function canRenderAttempt(a: AttemptDetail): boolean {
  return Boolean(SECTIONS[a.section] && QUESTION_TYPES[a.questionType]);
}

export function AttemptDetailView({
  attempt: a,
  responder = "self",
}: {
  attempt: AttemptDetail;
  responder?: Responder;
}) {
  const sec = SECTIONS[a.section];
  const meta = QUESTION_TYPES[a.questionType];

  // Writing and speaking are read back as prose and audio — a disabled textarea
  // or a dead record button would be a worse review than the response itself.
  // Everything else is reviewed in its real layout.
  const proseReview = meta.family === "writing" || meta.family === "speaking";
  // Deleted questions leave nothing to re-render in the layout.
  const canReplay = a.set !== null && a.items.every((i) => i.questionId && i.question);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="display text-xl">{meta.label}</h1>
        <span className={`chip chip-${sec.accent}`}>{sec.label}</span>
        {a.set?.title && <span className="chip">{a.set.title}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-paper-elev p-4">
        <AttemptScore
          correct={a.correct}
          graded={a.graded}
          items={a.items.length}
          bands={a.items.map((i) => i.band)}
          settled={a.items.filter((i) => settledUnscored(i, a.section)).length}
          section={a.section}
        />
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <span className="text-ink-muted">
            Attempted{" "}
            <span className="font-medium text-ink-soft">
              <LocalTime value={a.createdAt.toISOString()} />
            </span>
          </span>
        </div>
      </div>

      {!proseReview && canReplay ? (
        /* The passage/audio, the heading list or table, and every answer in
           place — the same screen it was answered on, with the marks filled in. */
        <AttemptReview {...toPlayerProps(a)} />
      ) : (
        <ProseReview attempt={a} responder={responder} />
      )}
    </>
  );
}

/** Rebuild the practice player's inputs from the stored attempt. */
function toPlayerProps(a: AttemptDetail): {
  set: PlayerSet;
  questions: PlayerQuestion[];
  answers: Record<string, Answer>;
  results: PlayerResult[];
} {
  const s = a.set!;
  const questions: PlayerQuestion[] = a.items.map((i) => ({
    id: i.questionId!,
    questionType: a.questionType,
    prompt: i.question!.prompt,
    content: i.question!.content as Record<string, unknown> | null,
    wordLimitMin: i.question!.wordLimitMin,
    prepSeconds: i.question!.prepSeconds,
    speakSeconds: i.question!.speakSeconds,
  }));

  const answers: Record<string, Answer> = {};
  for (const i of a.items) {
    if (i.questionId) answers[i.questionId] = (i.response ?? {}) as Answer;
  }

  const results: PlayerResult[] = a.items.map((i) => ({
    questionId: i.questionId!,
    isCorrect: i.isCorrect,
    correctAnswer: i.question!.correctAnswer,
    explanation: i.question!.explanation,
  }));

  return {
    set: {
      id: s.id,
      title: s.title,
      instructions: s.instructions,
      section: a.section,
      questionType: a.questionType,
      passageText: s.passageText,
      audioUrl: s.audioUrl,
      imageUrl: s.imageUrl,
      layout: s.layout,
      startNumber: s.startNumber,
    },
    questions,
    answers,
    results,
  };
}

/** Writing/speaking, or an attempt whose questions were deleted. */
function ProseReview({ attempt: a, responder }: { attempt: AttemptDetail; responder: Responder }) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* Trimmed, because reviewing a practice attempt is still practice — see
          `practiceInstruction`. Worth keeping in review rather than dropping:
          the word limit is often the reason an answer was marked wrong. */}
      {practiceInstruction(a.set?.instructions) && (
        <p className="rounded-xl border border-line bg-paper-elev p-4 text-sm text-ink-strong">
          {practiceInstruction(a.set?.instructions)}
        </p>
      )}

      <ol className="space-y-5">
        {a.items.map((item) => (
          <li key={item.responseId} className="space-y-3 rounded-xl border border-line p-4">
            <div className="flex items-start gap-3">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold tabular-nums ${
                  item.isCorrect === null
                    ? "bg-info text-white"
                    : item.isCorrect
                      ? "bg-success text-white"
                      : "bg-danger text-white"
                }`}
              >
                {item.number ?? "?"}
              </span>
              <div className="min-w-0 flex-1">
                {item.question === null ? (
                  // questionId is set null when content is deleted — the answer
                  // and its mark survive.
                  <p className="text-sm italic text-ink-muted">
                    This question has since been removed;{" "}
                    {responder === "self" ? "your" : "the student's"} answer is kept below.
                  </p>
                ) : (
                  item.question.prompt && (
                    <p className="text-sm font-medium text-ink">{item.question.prompt}</p>
                  )
                )}
              </div>
            </div>

            <AttemptAnswers
              questionType={a.questionType}
              content={item.question?.content ?? null}
              correctAnswer={item.question?.correctAnswer ?? null}
              response={item.response}
              layout={a.set?.layout ?? null}
              gapNumber={item.number}
              isCorrect={item.isCorrect}
              transcript={item.transcript}
              audioUrl={item.audioUrl}
              aiFeedback={item.aiFeedback}
              responder={responder}
            />

            {item.question?.explanation && (
              <div className="rounded-lg bg-paper-sunken p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Explanation
                </p>
                <p className="mt-1 text-sm text-ink-soft">{item.question.explanation}</p>
              </div>
            )}
          </li>
        ))}
      </ol>

      {a.set?.passageText && (
        <details className="rounded-xl border border-line bg-paper-elev p-4">
          <summary className="cursor-pointer text-sm font-medium text-ink-soft">
            Show the passage
          </summary>
          <article className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
            {a.set.passageText}
          </article>
        </details>
      )}
    </div>
  );
}

/**
 * An answer that will never get a band and is not waiting for one: a recording
 * judged to hold no speech, a speaking answer whose upload never arrived, a
 * writing task left blank. Mirrors `scorableResponse` in scoring/pending.ts —
 * calling these "awaiting" promised the candidate a band that was not coming.
 */
function settledUnscored(i: AttemptDetail["items"][number], section: string): boolean {
  if (i.band !== null) return false;
  const fb = i.aiFeedback;
  if (typeof fb === "object" && fb !== null && "unscorable" in fb) return true;
  if (section === "speaking") return !i.audioUrl;
  if (section === "writing") {
    const r = i.response as { text?: unknown } | null;
    return typeof r?.text !== "string" || r.text.trim() === "";
  }
  return false;
}

function AttemptScore({
  correct,
  graded,
  items,
  bands,
  settled,
  section,
}: {
  correct: number;
  graded: number;
  items: number;
  /** Per-response bands. Writing/Speaking are scored here, not by right/wrong. */
  bands: (string | null)[];
  /** Answers that will never be scored (no speech, no recording, blank). */
  settled: number;
  section: string;
}) {
  const noScoreLabel = section === "speaking" ? "no speech detected" : "nothing to score";
  // graded counts objective marks, and Writing/Speaking deliberately leave
  // is_correct NULL — so it is ALWAYS 0 for them. Reporting "awaiting" off that
  // alone told a candidate their band hadn't arrived when it was already stored
  // on the row. The band is the score for these sections, so read it.
  if (graded === 0) {
    const scored = bands
      .filter((b): b is string => b !== null)
      .map(Number)
      .filter(Number.isFinite);

    const pending = items - scored.length - settled;

    if (scored.length === 0) {
      // Nothing is coming: say why and what to do, not "awaiting".
      if (pending <= 0) {
        return (
          <span className="inline-flex items-center gap-2 rounded-lg bg-warning-soft px-3 py-1.5 text-sm font-semibold text-warning">
            {section === "speaking"
              ? "No speech detected · check your microphone and try again"
              : "Nothing to score · try again"}
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-2 rounded-lg bg-info-soft px-3 py-1.5 text-sm font-semibold text-info">
          {pending} response{pending !== 1 ? "s" : ""} awaiting AI band score
          {settled > 0 && ` · ${settled} ${noScoreLabel}`}
        </span>
      );
    }

    // Mean of the answers, to the nearest half band — the IELTS convention.
    const mean = Math.round((scored.reduce((t, b) => t + b, 0) / scored.length) * 2) / 2;
    return (
      <span className="inline-flex items-center gap-2 rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand">
        Band {mean.toFixed(1)}
        {scored.length > 1 && ` · mean of ${scored.length}`}
        {pending > 0 && ` · ${pending} still scoring`}
        {settled > 0 && ` · ${settled} ${noScoreLabel}`}
      </span>
    );
  }
  const all = correct === graded;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold ${
        all ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
      }`}
    >
      {all ? <Check className="size-4" /> : <X className="size-4" />}
      <span className="tabular-nums">
        {correct} / {graded} correct
      </span>
    </span>
  );
}
