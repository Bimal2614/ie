import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { and, count, eq } from "drizzle-orm";

import { db } from "@/db";
import { auditLog } from "@/db/schema";
import { env } from "@/lib/env";
import { SITE_URL } from "@/lib/site";
import { isUuid } from "@/lib/uuid";

/**
 * Opting out of marketing email.
 *
 * THE LINK IS THE CREDENTIAL. `/unsubscribe?u=<user id>&t=<signature>` works
 * without signing in, because a way out that sits behind a login form is not a
 * way out. The signature is an HMAC of the user id, so nobody can unsubscribe
 * an address they were never sent mail for by guessing ids.
 *
 * STORED AS AN AUDIT EVENT, not a column. Opting out is one-way and rare, and
 * `audit_log` already records who did what to an account and when — which is
 * also the question a complaint asks. Campaign audiences exclude anyone with
 * this event (src/lib/campaigns.ts). Transactional mail — password resets,
 * receipts, invites — never reads it.
 */

export const UNSUBSCRIBED_EVENT = "email.marketing.unsubscribed";

export function isUnsubscribeConfigured(): boolean {
  return Boolean(env.EMAIL_UNSUBSCRIBE_SECRET);
}

function sign(userId: string): string {
  const secret = env.EMAIL_UNSUBSCRIBE_SECRET;
  if (!secret) throw new Error("EMAIL_UNSUBSCRIBE_SECRET is not set");
  return createHmac("sha256", secret).update(`unsubscribe:${userId}`).digest("base64url");
}

/** The link for one recipient. Throws when the secret is unset — check first. */
export function unsubscribeUrl(userId: string): string {
  const params = new URLSearchParams({ u: userId, t: sign(userId) });
  return `${SITE_URL}/unsubscribe?${params.toString()}`;
}

/** True when `token` is the signature this server would have put in the link. */
export function verifyUnsubscribe(userId: unknown, token: unknown): userId is string {
  if (!isUnsubscribeConfigured()) return false;
  if (typeof userId !== "string" || !isUuid(userId) || typeof token !== "string") return false;
  const expected = Buffer.from(sign(userId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function isUnsubscribed(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ n: count() })
    .from(auditLog)
    .where(and(eq(auditLog.userId, userId), eq(auditLog.event, UNSUBSCRIBED_EVENT)));
  return Number(row?.n ?? 0) > 0;
}

/** Record the opt-out. Idempotent: a second click writes nothing. */
export async function recordUnsubscribe(userId: string, ip: string | null, userAgent: string | null) {
  if (await isUnsubscribed(userId)) return;
  await db.insert(auditLog).values({
    userId,
    event: UNSUBSCRIBED_EVENT,
    ipAddress: ip,
    userAgent,
    metadata: { via: "link" },
  });
}
