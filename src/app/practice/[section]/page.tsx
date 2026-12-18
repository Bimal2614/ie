import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Layers, BookOpen, Headphones, PenLine, Mic, Sparkles } from "lucide-react";
import { getSectionTypeCounts } from "@/lib/content-stats";
import { SECTIONS, SECTION_ORDER, SECTION_TYPES, SET_NOUN, QUESTION_TYPES, type SectionKey, type QuestionTypeKey } from "@/lib/ielts";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const sec = SECTIONS[section as SectionKey];
  return { title: `${sec ? sec.label : "Practice"} · IELTSVega`, robots: { index: false } };
}

const SECTION_ICON: Record<SectionKey, typeof Headphones> = {
  listening: Headphones,
  reading: BookOpen,
  writing: PenLine,
  speaking: Mic,
};

/**
 * Section card borders — a full border in the section's colour, as PTEAce
 * does it (never a left-rail accent). Colours come from the --section-* design
 * tokens rather than raw palette values, so a theme change reaches them.
 */
const SECTION_FRAME: Record<SectionKey, { border: string; hoverBorder: string }> = {
  speaking:  { border: "border-section-speaking/40",  hoverBorder: "hover:border-section-speaking/70" },
  writing:   { border: "border-section-writing/40",   hoverBorder: "hover:border-section-writing/70" },
  reading:   { border: "border-section-reading/40",   hoverBorder: "hover:border-section-reading/70" },
  listening: { border: "border-section-listening/40", hoverBorder: "hover:border-section-listening/70" },
};

const ACCENT_ICON_BG: Record<SectionKey, string> = {
  listening: "bg-section-listening-soft text-section-listening",
  reading:   "bg-section-reading-soft text-section-reading",
  writing:   "bg-section-writing-soft text-section-writing",
  speaking:  "bg-section-speaking-soft text-section-speaking",
};

export default async function SectionPracticePage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!SECTION_ORDER.includes(section as SectionKey)) notFound();

  const secKey = section as SectionKey;
  const sec = SECTIONS[secKey];
  const Icon = SECTION_ICON[secKey];
  const frame = SECTION_FRAME[secKey];
  const sectionTypes = SECTION_TYPES[secKey];

  // Practice UNITS per type — a "unit" is one set (a recording / passage), the
  // thing the player pages through (1/1, 2/2…), not each numbered sub-question
  // under it. Counting sub-questions overstated the library: a single recording
  // with three MCs read as "3 questions" but is one exercise.
  //
  // Cached, not queried per visit: the number is the same for every account and
  // moves only when an import runs. See src/lib/content-stats.ts.
  const countByType = await getSectionTypeCounts(secKey);
  const totalAvailable = Object.values(countByType).reduce((a, b) => a + b, 0);
  // The player's own word for one set: Recording / Passage / Task / Topic.
  const unit = SET_NOUN[secKey].toLowerCase();
  const plural = (n: number) => `${n.toLocaleString()} ${unit}${n === 1 ? "" : "s"}`;

  return (
    <div className="space-y-8">
      {/* ── Section header (PTE-style: icon + title + subtitle + meta chips) ── */}
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className={cn("grid h-12 w-12 place-items-center rounded-xl", ACCENT_ICON_BG[secKey])}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="display text-3xl md:text-4xl">{sec.label}</h1>
          <p className="mt-1 text-sm text-ink-muted">{sec.blurb}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip">
              <Clock className="h-3.5 w-3.5" />
              {sec.durationMin} min in exam
            </span>
            <span className="chip">
              <Layers className="h-3.5 w-3.5" />
              {sectionTypes.length} task types
            </span>
            <span className="chip">
              <BookOpen className="h-3.5 w-3.5" />
              {plural(totalAvailable)} available
            </span>
          </div>
        </div>
      </div>

      {/* ── Task cards grid (PTE-style: 3 columns) ── */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sectionTypes.map((typeKey) => {
          const meta = QUESTION_TYPES[typeKey];
          const qCount = countByType[typeKey] ?? 0;
          const disabled = qCount === 0;

          return disabled ? (
            <div
              key={typeKey}
              className={cn(
                "flex h-full flex-col gap-3 rounded-xl border bg-paper-elev p-4 shadow-[var(--shadow-sm)] opacity-60 cursor-not-allowed",
                frame.border,
              )}
            >
              <TaskCardInner meta={meta} qCount={qCount} unit={unit} disabled secKey={secKey} />
            </div>
          ) : (
            <Link
              key={typeKey}
              href={`/practice/${section}/${typeKey}`}
              className={cn(
                "group flex h-full flex-col gap-3 rounded-xl border bg-paper-elev p-4 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]",
                frame.border,
                frame.hoverBorder,
              )}
            >
              <TaskCardInner meta={meta} qCount={qCount} unit={unit} disabled={false} secKey={secKey} />
            </Link>
          );
        })}
      </div>

      {/* Writing only: mark a question the candidate brings themselves. */}
      {secKey === "writing" && (
        <Link
          href="/practice/check-writing"
          className={cn(
            "group flex flex-col gap-4 rounded-xl border border-dashed bg-section-writing-soft/40 p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] sm:flex-row sm:items-center",
            frame.border,
            frame.hoverBorder,
          )}
        >
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-section-writing text-white">
            <PenLine className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-semibold leading-tight text-ink-strong">Check your own essay</h3>
              <span className="chip chip-accent">
                <Sparkles className="h-3 w-3" />
                AI scored
              </span>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Have a Task 2 question from a book, your class or a recent exam? Paste it with your essay and get a band and
              examiner-style feedback.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-all group-hover:translate-x-0.5 group-hover:bg-brand-hover sm:self-center">
            Check my essay
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}

/** Inner content of a task card — shared between disabled div and active Link. */
function TaskCardInner({
  meta,
  qCount,
  unit,
  disabled,
}: {
  meta: (typeof QUESTION_TYPES)[QuestionTypeKey];
  qCount: number;
  unit: string;
  disabled: boolean;
  secKey: SectionKey;
}) {
  return (
    <>
      {/* Title + AI badge */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-ink-strong leading-tight">
          {meta.label}
        </h3>
        {meta.aiEvaluated && (
          <span className="chip chip-accent shrink-0">
            <Sparkles className="h-3 w-3" />
            AI scored
          </span>
        )}
      </div>

      {/* One-line description */}
      <p className="text-sm text-ink-muted">{meta.shortDescription}</p>

      {/* Skill tags */}
      <div className="flex flex-wrap gap-1">
        {meta.scoredSkills.map((skill) => (
          <span key={skill} className="chip text-[10px]">
            {skill}
          </span>
        ))}
      </div>

      {/* Count + CTA */}
      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <span className="text-xs text-ink-muted">
          {qCount > 0 ? `${qCount.toLocaleString()} ${unit}${qCount !== 1 ? "s" : ""}` : "Library coming"}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-all",
            disabled
              ? "bg-ink-muted"
              : "bg-brand group-hover:translate-x-0.5 group-hover:bg-brand-hover group-hover:shadow-md",
          )}
        >
          Practice
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </>
  );
}
