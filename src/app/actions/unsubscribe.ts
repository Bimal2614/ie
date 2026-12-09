"use server";

import { redirect } from "next/navigation";

import { recordUnsubscribe, verifyUnsubscribe } from "@/lib/email/unsubscribe";
import { getRequestContext } from "@/lib/session";

/**
 * The button on /unsubscribe. No session: the signed link is the credential
 * (see src/lib/email/unsubscribe.ts), so it is checked again here rather than
 * trusted from the page that rendered the form.
 */
export async function unsubscribeAction(formData: FormData): Promise<void> {
  const userId = formData.get("u");
  const token = formData.get("t");
  if (!verifyUnsubscribe(userId, token)) redirect("/unsubscribe");

  const { ip, userAgent } = await getRequestContext();
  await recordUnsubscribe(userId, ip, userAgent);
  redirect("/unsubscribe?done=1");
}
