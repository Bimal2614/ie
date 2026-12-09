"use server";

import { requireAdmin } from "@/lib/dal";
import {
  isCampaignId,
  sendCampaignBatch,
  sendCampaignTest,
  sendingBlockedReason,
  type CampaignBatch,
} from "@/lib/campaigns";
import { isUuid } from "@/lib/uuid";

/**
 * The admin Emails screen's two buttons. Both are public endpoints like any
 * Server Action, so each re-checks the admin and its own input; the screen's
 * disabled states are UX, not the gate.
 */

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

/**
 * One batch of a campaign. The screen calls this in a loop, passing back
 * `nextAfterId`, until it comes back NULL.
 */
export async function sendCampaignBatchAction(input: {
  campaignId: unknown;
  afterId: unknown;
}): Promise<Result<CampaignBatch>> {
  const admin = await requireAdmin();
  if (!isCampaignId(input.campaignId)) return { ok: false, error: "Unknown campaign." };
  const afterId = input.afterId ?? null;
  if (afterId !== null && (typeof afterId !== "string" || !isUuid(afterId))) {
    return { ok: false, error: "That request wasn't valid." };
  }
  const blocked = sendingBlockedReason();
  if (blocked) return { ok: false, error: blocked };

  const batch = await sendCampaignBatch(input.campaignId, afterId, admin.id);
  console.log(
    `[campaign] "${input.campaignId}" batch by ${admin.id}: ${batch.sent} sent, ${batch.failed} failed` +
      (batch.nextAfterId ? "" : " (last batch)"),
  );
  return { ok: true, ...batch };
}

/** Send the campaign to the signed-in admin's own address, to see it in a real inbox. */
export async function sendCampaignTestAction(campaignId: unknown): Promise<Result<{ to: string }>> {
  const admin = await requireAdmin();
  if (!isCampaignId(campaignId)) return { ok: false, error: "Unknown campaign." };
  const blocked = sendingBlockedReason();
  if (blocked) return { ok: false, error: blocked };

  const ok = await sendCampaignTest(campaignId, admin);
  return ok ? { ok: true, to: admin.email } : { ok: false, error: "The test email couldn't be sent." };
}
