import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { mockTestAnswers, mockTestSessions, userResponses } from "@/db/schema";
import { getCurrentUser } from "@/lib/dal";
import { recordViewerFor } from "@/lib/record-access";
import { guardMedia, RateLimitError } from "@/lib/security/rate-guard";
import { keyFromUrl, presignGetUrl } from "@/lib/speech/s3";
import { isUuid } from "@/lib/uuid";

/**
 * Playback for a candidate's speaking recording — to the candidate, or to
 * someone allowed to read their record.
 *
 * `<audio src="/api/practice/recording/[id]">` lands here, where `id` is the
 * answer row's id — a `user_responses` id for practice, or a `mock_test_answers`
 * id for a mock. We verify the session, verify the caller may read the record
 * the row belongs to, then 302 to a short-lived presigned URL.
 *
 * WHY THE BUCKET LOCATION NEVER LEAVES THE SERVER. These objects are recordings
 * of people speaking. The stored value is `s3://bucket/key`, and the key is
 * `<prefix>/<userId>/<uuid>.wav` — so handing it to the browser would publish
 * the bucket name, the folder layout, and another user's id. Returning our own
 * path instead means the client holds an opaque reference it can only use as
 * itself: the presigned URL is minted per request, expires, and is never stored
 * anywhere a copied link could outlive.
 *
 * ACCESS IS THE WHOLE POINT. Unlike the media routes next to this one — which
 * serve published content every signed-in user may read — a recording belongs
 * to one person. It plays for that person, for our admins, and for the class
 * that person belongs to (the partner panel reviews a student's answers the way
 * the student does — Privacy Policy §9), and for nobody else:
 * `recordViewerFor` decides, from the row's owner. Every refusal is the same 404
 * as a missing row, so a valid uuid belonging to somebody else confirms nothing.
 */

/** The stored `s3://` location and whose recording it is, or null. */
async function recordingRow(id: string): Promise<{ audioUrl: string; ownerId: string } | null> {
  const [practice] = await db
    .select({ audioUrl: userResponses.audioUrl, ownerId: userResponses.userId })
    .from(userResponses)
    .where(eq(userResponses.id, id))
    .limit(1);
  if (practice?.audioUrl) return { audioUrl: practice.audioUrl, ownerId: practice.ownerId };

  // Mock answers hang off a session rather than carrying a user id, so the
  // owner comes through the join.
  const [mock] = await db
    .select({ audioUrl: mockTestAnswers.audioUrl, ownerId: mockTestSessions.userId })
    .from(mockTestAnswers)
    .innerJoin(mockTestSessions, eq(mockTestSessions.id, mockTestAnswers.sessionId))
    .where(eq(mockTestAnswers.id, id))
    .limit(1);
  return mock?.audioUrl ? { audioUrl: mock.audioUrl, ownerId: mock.ownerId } : null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  try {
    // guardMedia, not guardGeneral: a review page fires one request per
    // <audio>, so a couple of reloads spent the 60/minute general allowance and
    // three of those deactivated the account (17 Nov 2026, a real candidate).
    // Playing back your own answers is not abuse — see guardMedia.
    await guardMedia(user.id);
  } catch (e) {
    if (e instanceof RateLimitError) {
      return new NextResponse("Too many requests: slow down.", { status: 429 });
    }
    throw e;
  }

  const { id } = await params;
  if (!isUuid(id)) return new NextResponse("Not found", { status: 404 });

  const row = await recordingRow(id);
  // Deliberately indistinguishable from "no such row": a different response for
  // "exists but isn't yours" would confirm which ids are real.
  if (!row || !(await recordViewerFor(user, row.ownerId))) {
    return new NextResponse("Not found", { status: 404 });
  }

  const key = keyFromUrl(row.audioUrl);
  if (!key) return new NextResponse("Media unavailable", { status: 404 });

  const target = await presignGetUrl(key, 3600);
  if (!target) return new NextResponse("Media unavailable", { status: 404 });

  const res = NextResponse.redirect(target, 302);
  // Private: a shared cache must never hold one person's recording.
  res.headers.set("Cache-Control", "private, max-age=300");
  return res;
}
