import "server-only";

import { ownsStudent } from "@/lib/partners";
import type { RecordViewer } from "@/lib/record-viewer";
import type { AuthenticatedUser } from "@/lib/session";

/**
 * May this signed-in user read this candidate's record — and if so, as whom?
 *
 * The candidate themselves, any admin, and the class the candidate belongs to.
 * Nobody else: a partner asking about somebody else's student, or one candidate
 * asking about another, gets null, and the caller answers 404 so that a guessed
 * id is indistinguishable from one that does not exist.
 *
 * THE PAGES DO NOT USE THIS. Each one already has a gate that suits it —
 * `requireAdmin()`, or `partnerStudentSubject` whose `partner_id` predicate is
 * the check — and loads the record with the viewer that gate proved. This is
 * for the one place that is handed nothing but a row id and has to work out
 * whose it is first: the recording playback route.
 */
export async function recordViewerFor(
  user: AuthenticatedUser,
  studentId: string,
): Promise<RecordViewer | null> {
  if (user.id === studentId) return "owner";
  if (user.role === "admin") return "admin";
  if (user.role === "partner" && user.partnerId && (await ownsStudent(user.partnerId, studentId))) {
    return "partner";
  }
  return null;
}
