import { AlertCircle } from "lucide-react";

import { CampaignCard, type CampaignCardProps } from "@/components/admin/campaign-card";
import { CAMPAIGNS, campaignAudienceSize, sendingBlockedReason } from "@/lib/campaigns";
import { requireAdmin } from "@/lib/dal";
import { SITE_URL } from "@/lib/site";

/**
 * Covers the Server Actions this page calls too: each one sends a batch of
 * campaign email, and 60 seconds leaves ample room (see CAMPAIGN_BATCH_SIZE).
 */
export const maxDuration = 60;

/**
 * Marketing email. Each campaign is a template with its audience fixed to it —
 * see src/lib/campaigns.ts for who is in each one and who is never emailed.
 */
export default async function AdminEmailsPage() {
  await requireAdmin();
  const now = new Date();
  const blockedReason = sendingBlockedReason();

  const campaigns: CampaignCardProps[] = await Promise.all(
    CAMPAIGNS.map(async (c) => {
      const sample = c.render({ name: "Alex Sharma", unsubscribeUrl: `${SITE_URL}/unsubscribe` });
      return {
        id: c.id,
        name: c.name,
        audience: c.audience,
        subject: sample.subject,
        cooldownDays: c.cooldownDays,
        recipients: await campaignAudienceSize(c.id, now),
        previewHtml: sample.html,
        blocked: blockedReason !== null,
      };
    }),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-2xl text-ink">Emails</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Marketing campaigns. Students of partner classes, people who unsubscribed and disabled
          accounts are never included. Emails go out as soon as you confirm.
        </p>
      </div>

      {blockedReason && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-sm text-warning">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {blockedReason}
        </p>
      )}

      {campaigns.map((c) => (
        <CampaignCard key={c.id} {...c} />
      ))}
    </div>
  );
}
