import { isSpeakingFailure } from "@/lib/scoring/speaking-feedback";

/**
 * Who is reading a candidate's practice record, and what each of them is shown.
 *
 * Three people read the same answers: the candidate themselves, our own staff
 * from the admin console, and the class a candidate belongs to from the partner
 * panel. They see the same record — the answer, the recording, the band and the
 * written feedback — trimmed HERE, on the server, so what a viewer may not see
 * is never sent rather than merely left unrendered:
 *
 *   - Nobody gets the storage location the answer payload carries — not even
 *     the candidate. A speaking answer's `response` jsonb holds the `s3://bucket/
 *     <prefix>/<userId>/<uuid>.wav` it was recorded to; review plays the
 *     recording through the gated route (`mediaUrl.recording`), so nothing on
 *     screen reads the raw value, and it publishes the bucket and its layout.
 *     (A sitting still in progress does carry it — the draft is how a take is
 *     attached to its answer — but that is the live test, not a review.)
 *
 *   - A partner loses our scoring internals: the breadcrumb a failed scoring run
 *     leaves (upstream status codes and error text), and the engine metadata
 *     (model and engine names). Neither is rendered for anybody — they are for us
 *     — but a class is a third party, so they do not leave the building.
 *     Staff keep both: they are exactly what support needs to explain a missing
 *     band.
 *
 * Pure, so it can be reasoned about and tested without a database. Who MAY read
 * a record is a separate question, answered in src/lib/record-access.ts.
 */
export type RecordViewer = "owner" | "admin" | "partner";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function omit(record: Record<string, unknown>, keys: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));
}

/**
 * The candidate's answer payload, as any review shows it: without the recording's
 * storage location. The same for every viewer, so it takes none.
 */
export function responseFor(response: unknown): unknown {
  const r = asRecord(response);
  return r && "audioUrl" in r ? omit(r, ["audioUrl"]) : response;
}

/** The stored `ai_feedback`, as this viewer may see it. */
export function feedbackFor(aiFeedback: unknown, viewer: RecordViewer): unknown {
  if (viewer !== "partner") return aiFeedback;
  // A failed run is a breadcrumb, not a report — there is nothing in it for a
  // class, and the review already treats it as "still scoring".
  if (isSpeakingFailure(aiFeedback)) return null;

  const fb = asRecord(aiFeedback);
  if (!fb) return aiFeedback;

  const shown = omit(fb, ["meta", "lastError"]);
  // The speaking discriminator — the review branches on it — so it stays. Any
  // other value names the vendor that marked the answer, and goes.
  if (shown.provider !== "ielts-speaking-eval") delete shown.provider;
  // The verdict stays (it is why there is no band); the engine's own words for
  // it do not.
  const unscorable = asRecord(shown.unscorable);
  if (unscorable) shown.unscorable = { ...unscorable, detail: null };
  return shown;
}
