/**
 * The mock-test exam clock.
 *
 * A real IELTS is not four independent stopwatches — it is one sitting with a
 * running-order. The invigilator does not stop the clock because you left the
 * room, and Listening does not wait for you to come back. So a sitting is
 * planned ONCE, as absolute instants, and every later question ("what section
 * am I on?", "how long is left?", "is this paper over?") is answered by asking
 * that plan where `now` falls.
 *
 * This is what makes resume behave like the exam hall rather than like a paused
 * video: start a paper, close the laptop 5 minutes into Listening, come back 50
 * minutes later, and you are 10 minutes into Reading with Listening gone. No
 * client can argue with it, because the plan is stored server-side and `now` is
 * the server's.
 *
 * Pure functions with no DB or React imports, so the action layer, the seed
 * builder and the player can all share the same arithmetic.
 */

import { SECTION_ORDER, type SectionKey } from "@/lib/ielts";

/* ------------------------------------------------------------------ *
 * Durations
 * ------------------------------------------------------------------ */

/**
 * Minutes each module is quoted at: what the catalogue, the progress rail and
 * the paper's total tell the candidate.
 *
 * Deliberately NOT `SECTIONS[x].durationMin`, which is the officially quoted
 * figure used in marketing copy. Two of them differ from what a candidate
 * actually sits:
 *
 *  - Listening is the recording (about 30 minutes) plus the 2-minute check the
 *    computer-delivered test gives at the end. There is no 10-minute transfer
 *    window on computer, so the mock does not give one either. The clock itself
 *    follows the recording, not this figure: see LISTENING_CHECK_SECONDS.
 *  - Speaking is quoted as "11-14 minutes", so a fixed clock has to pick the
 *    top of the range plus a little, or a candidate mid-answer is cut off. It
 *    then carries the set-up minute in front of the interview — see
 *    SPEAKING_PREP_SECONDS.
 */
export const MOCK_MODULE_MINUTES: Record<SectionKey, number> = {
  listening: 32, // ~30 min recording + 2 min check, as on the computer test
  reading: 60,
  writing: 60, // Task 1 ~20 + Task 2 ~40, sat as one 60-minute block
  speaking: 16, // 1 min set-up + an 11-14 minute interview, with a margin
};

/**
 * Time to check answers once the Listening recording ends.
 *
 * Listening is not a fixed slot. The recordings run from about 25 to 32
 * minutes, and a flat 40 left a candidate whose tape ended at minute 25 staring
 * at 15 empty minutes, which no candidate gets on test day. So the slot is
 * planned at LISTENING_CEILING_MINUTES and, when the recording ends, the player
 * reports it and the server closes the module this many seconds later
 * (`closeListeningAt`). The rest of the paper moves up with it.
 */
export const LISTENING_CHECK_SECONDS = 120;

/**
 * The longest a Listening slot can run: the bell for a recording that never
 * reports its end (audio blocked, tab closed mid-tape). Long enough that no
 * recording is cut off before its last question.
 */
export const LISTENING_CEILING_MINUTES = 40;

/**
 * The set-up window in front of the interview, spent on <SpeakingPrep/>.
 *
 * INSIDE the Speaking module's own budget, which is why the module is 16
 * minutes and not 15. A written paper ends with a pen going down; an interview
 * starts with a microphone that has never been tested, and on test day the walk
 * to the examiner's room is where that gets sorted out.
 *
 * Charging it to the module is what makes every route through the hand-over
 * cost the same. Sit Writing out to the bell or finish it half an hour early:
 * either way the minute is spent here and the interview still has its fifteen.
 * Taking it out of the module instead would have made the early finisher's
 * minute free and the bell-ringer's minute come out of Part 3.
 */
export const SPEAKING_PREP_SECONDS = 60;

/** One line of exam-hall guidance per module, shown before it starts. */
export const MOCK_MODULE_NOTE: Record<SectionKey, string> = {
  listening:
    "The recording plays once. When it ends you get 2 minutes to check your answers, as on the computer-delivered test.",
  reading: "60 minutes for all three passages. No extra transfer time.",
  writing: "Spend about 20 minutes on Task 1 and 40 on Task 2. Task 2 is worth twice as much.",
  speaking:
    "Starts with a set-up minute, then the interview. Answer out loud — Part 2 gives you 1 minute to prepare.",
};

/**
 * How long a module's slot is PLANNED for when the timeline is built. The same
 * as the quoted minutes except Listening, which is planned at its ceiling and
 * shortened when the recording ends.
 */
export function moduleSeconds(section: SectionKey): number {
  if (section === "listening") return LISTENING_CEILING_MINUTES * 60;
  return MOCK_MODULE_MINUTES[section] * 60;
}

/** Minutes for a whole paper made of these modules. */
export function totalMinutes(sections: SectionKey[]): number {
  return sections.reduce((n, s) => n + MOCK_MODULE_MINUTES[s], 0);
}

/* ------------------------------------------------------------------ *
 * The timeline
 * ------------------------------------------------------------------ */

/**
 * One module's slot in a sitting. Instants are ISO strings because this lives
 * in a jsonb column and travels through server actions — a `Date` would arrive
 * as a string on one side of that boundary and a Date on the other.
 */
export type MockModuleSlot = {
  section: SectionKey;
  /** Position in the paper, 0-based. */
  index: number;
  startsAt: string;
  endsAt: string;
};

export type MockTimeline = MockModuleSlot[];

/** Plan a sitting: each module follows the last, starting at `from`. */
export function buildTimeline(sections: SectionKey[], from: Date = new Date()): MockTimeline {
  let cursor = from.getTime();
  return sections.map((s, index) => {
    const startsAt = cursor;
    cursor += moduleSeconds(s) * 1000;
    return {
      section: s,
      index,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(cursor).toISOString(),
    };
  });
}

/**
 * Move every module from `fromIndex` onward to start at `at`.
 *
 * The ONE thing that shifts a plan, and only ever earlier: a candidate who
 * finishes Reading with 12 minutes to spare goes straight into Writing instead
 * of watching a clock run down. Their Writing hour is still an hour — an early
 * finish buys back the waiting, never extra time — and the modules behind it
 * move up with it, so the paper simply ends 12 minutes sooner.
 *
 * THE MODULE BEING LEFT IS CLOSED AT `at`. Without that its window still covers
 * the present, and since the windows are searched in order, `resolveTimeline`
 * would put the candidate straight back into the module they just handed in —
 * with the time they thought they had given up still on the clock. It is also
 * simply true: the module ended when they finished it.
 *
 * Earlier modules are otherwise left exactly as they were. They are history, and
 * rewriting them would rewrite how long the candidate actually had.
 */
export function rebaseTimeline(
  timeline: MockTimeline,
  fromIndex: number,
  at: Date = new Date(),
): MockTimeline {
  const now = at.getTime();
  let cursor = now;
  return timeline.map((slot) => {
    if (slot.index < fromIndex - 1) return slot;
    if (slot.index === fromIndex - 1) {
      // Truncate, never extend: a module whose bell already went keeps the end
      // it had, or an advance arriving late would hand back time.
      const ends = Math.min(Date.parse(slot.endsAt), now);
      return { ...slot, endsAt: new Date(Math.max(ends, Date.parse(slot.startsAt))).toISOString() };
    }
    const startsAt = cursor;
    cursor += moduleSeconds(slot.section) * 1000;
    return {
      ...slot,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(cursor).toISOString(),
    };
  });
}

/**
 * Close a Listening module 2 minutes after its recording ended.
 *
 * Shortens, never extends: a slot already due to end sooner keeps its end, so a
 * repeated or late report cannot hand back time. Every later module moves up to
 * start at the new end, exactly as an early hand-in would move them.
 */
export function closeListeningAt(
  timeline: MockTimeline,
  index: number,
  tapeEndedAt: Date = new Date(),
): MockTimeline {
  const slot = timeline.find((s) => s.index === index);
  if (!slot) return timeline;
  const at = Math.min(
    Date.parse(slot.endsAt),
    tapeEndedAt.getTime() + LISTENING_CHECK_SECONDS * 1000,
  );
  return rebaseTimeline(timeline, index + 1, new Date(at));
}

export type TimelinePosition = {
  /** Index into the timeline of the module the clock is in. */
  index: number;
  section: SectionKey;
  /** Seconds left in that module. 0 only when the whole paper is over. */
  remainingSeconds: number;
  /** The clock has run past the last module — the paper is finished. */
  expired: boolean;
};

/**
 * Where the clock is now.
 *
 * Not "where the candidate left off": a module whose window has passed is gone
 * whether or not it was answered, which is the whole point of a fixed timeline.
 * Which modules that cost them is a separate question — it needs to know where
 * they were, not just where the clock is — and is answered by `skippedBetween`.
 */
export function resolveTimeline(
  timeline: MockTimeline,
  now: Date = new Date(),
): TimelinePosition | null {
  if (timeline.length === 0) return null;
  const t = now.getTime();

  const last = timeline[timeline.length - 1];
  if (t >= Date.parse(last.endsAt)) {
    return {
      index: last.index,
      section: last.section,
      remainingSeconds: 0,
      expired: true,
    };
  }

  // Before the first module's start (clock skew, or a plan built a moment
  // ahead): the sitting has not begun, so it is at module 0 with its full time.
  const first = timeline[0];
  if (t < Date.parse(first.startsAt)) {
    return {
      index: first.index,
      section: first.section,
      remainingSeconds: moduleSeconds(first.section),
      expired: false,
    };
  }

  const at = timeline.find((s) => t >= Date.parse(s.startsAt) && t < Date.parse(s.endsAt));
  // Gaps are impossible by construction (each slot starts where the last ended),
  // but a hand-edited plan should degrade to "the next module that hasn't ended"
  // rather than throwing a candidate out of their exam.
  const slot = at ?? timeline.find((s) => t < Date.parse(s.endsAt)) ?? last;

  return {
    index: slot.index,
    section: slot.section,
    remainingSeconds: Math.max(0, Math.round((Date.parse(slot.endsAt) - t) / 1000)),
    expired: false,
  };
}

/**
 * The modules whose time ran out rather than being handed in.
 *
 * `from` is where the sitting was last recorded as being, `to` is where the
 * clock is now: everything in between closed on the bell. Handing a module in
 * moves the recorded position with it, so a candidate working through the paper
 * in order always gets an empty list — and someone who closed their laptop
 * during Listening and came back an hour later is told exactly what it cost.
 *
 * Deliberately NOT "every module before the current one": that is equally true
 * of a normal sitting, and would leave a warning about lost time on screen for
 * the rest of the paper.
 */
export function lapsedBetween(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = Math.max(0, from); i < to; i++) out.push(i);
  return out;
}

/** When the whole paper ends — the last module's deadline. */
export function timelineEnd(timeline: MockTimeline): Date | null {
  if (timeline.length === 0) return null;
  return new Date(Date.parse(timeline[timeline.length - 1].endsAt));
}

/**
 * Read a stored `timeline` column back, discarding anything that isn't a plan
 * we recognise. A session written before a schema change, or by hand, must fail
 * closed to "no plan" rather than produce a timeline with NaN deadlines.
 */
export function parseTimeline(raw: unknown): MockTimeline {
  if (!Array.isArray(raw)) return [];
  const out: MockTimeline = [];
  for (const v of raw) {
    if (!v || typeof v !== "object") continue;
    const s = v as Record<string, unknown>;
    if (!SECTION_ORDER.includes(s.section as SectionKey)) continue;
    if (typeof s.startsAt !== "string" || typeof s.endsAt !== "string") continue;
    if (Number.isNaN(Date.parse(s.startsAt)) || Number.isNaN(Date.parse(s.endsAt))) continue;
    out.push({
      section: s.section as SectionKey,
      index: typeof s.index === "number" ? s.index : out.length,
      startsAt: s.startsAt,
      endsAt: s.endsAt,
    });
  }
  return out.sort((a, b) => a.index - b.index);
}
