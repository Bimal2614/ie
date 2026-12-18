import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PenLine, Sparkles } from "lucide-react";
import { OwnWritingCheck } from "@/components/practice/own-writing-check";

export const metadata: Metadata = { title: "Check your own essay · Writing", robots: { index: false } };

/**
 * "Check your own essay": any Task 2 question the candidate has, from a
 * book, a class or a recent exam, marked by the same AI examiner as the
 * library. See submitOwnWriting for how it is stored and paid for.
 */
export default function CheckOwnWritingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Link href="/practice/writing" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Writing
      </Link>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-section-writing-soft text-section-writing">
          <PenLine className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="display text-3xl">Check your own essay</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Got a Task 2 question from a book, your class or a recent exam? Paste it with your essay and get a band with
            examiner-style feedback.
          </p>
        </div>
        <span className="chip chip-accent shrink-0">
          <Sparkles className="h-3 w-3" />
          AI scored
        </span>
      </div>

      <OwnWritingCheck />
    </div>
  );
}
