"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, FlaskConical, Loader2, Send, Square, Users } from "lucide-react";

import { sendCampaignBatchAction, sendCampaignTestAction } from "@/app/actions/campaigns";
import { cardClass } from "@/components/dashboard/ui";
import type { CampaignId } from "@/lib/campaigns";
import { cn } from "@/lib/utils";

/**
 * One campaign on /admin/emails: who it reaches, what it looks like, and the
 * buttons that send it.
 *
 * SENT IN BATCHES FROM HERE, one Server Action call per batch, so no single
 * request runs long enough to hit the function's time limit. Stopping, closing
 * the tab or a dropped connection loses nothing: every successful send is
 * recorded, the audience excludes whoever already got it, and pressing Send
 * again carries on with the people still waiting.
 */

export type CampaignCardProps = {
  id: CampaignId;
  name: string;
  audience: string;
  subject: string;
  cooldownDays: number;
  recipients: number;
  /** The email rendered for a sample recipient. Our own markup, escaped. */
  previewHtml: string;
  /** Set when this deployment cannot send (no SMTP, no unsubscribe secret). */
  blocked: boolean;
};

type BatchResult = Awaited<ReturnType<typeof sendCampaignBatchAction>>;
type Notice = { tone: "ok" | "error"; text: string };

const outline =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-sunken disabled:opacity-50";

export function CampaignCard({
  id,
  name,
  audience,
  subject,
  cooldownDays,
  recipients,
  previewHtml,
  blocked,
}: CampaignCardProps) {
  const router = useRouter();
  const [showPreview, setShowPreview] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [running, setRunning] = useState(false);
  const [testing, setTesting] = useState(false);
  const [progress, setProgress] = useState<{ sent: number; failed: number } | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const stopRequested = useRef(false);

  const busy = running || testing;
  const plural = recipients === 1 ? "" : "s";

  async function sendTest() {
    setTesting(true);
    setNotice(null);
    try {
      const res = await sendCampaignTestAction(id);
      setNotice(res.ok ? { tone: "ok", text: `Test sent to ${res.to}.` } : { tone: "error", text: res.error });
    } catch {
      setNotice({ tone: "error", text: "The test email couldn't be sent. Try again." });
    } finally {
      setTesting(false);
    }
  }

  async function sendAll() {
    setConfirming(false);
    setRunning(true);
    setNotice(null);
    stopRequested.current = false;
    const total = { sent: 0, failed: 0 };
    setProgress({ ...total });

    let afterId: string | null = null;
    try {
      for (;;) {
        const res: BatchResult = await sendCampaignBatchAction({ campaignId: id, afterId });
        if (!res.ok) {
          setNotice({ tone: "error", text: res.error });
          break;
        }
        total.sent += res.sent;
        total.failed += res.failed;
        setProgress({ ...total });
        if (!res.nextAfterId) {
          setNotice({
            tone: total.failed > 0 ? "error" : "ok",
            text: `Done: ${total.sent} sent, ${total.failed} failed.${total.failed > 0 ? " Send again to retry the failures." : ""}`,
          });
          break;
        }
        if (stopRequested.current) {
          setNotice({ tone: "ok", text: `Stopped after ${total.sent} sent. Press Send to carry on.` });
          break;
        }
        afterId = res.nextAfterId;
      }
    } catch {
      setNotice({
        tone: "error",
        text: `The connection dropped after ${total.sent} sent. Nobody is emailed twice: press Send to carry on.`,
      });
    } finally {
      setRunning(false);
      router.refresh();
    }
  }

  return (
    <section className={cn(cardClass, "p-5")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-ink">{name}</h2>
          <p className="mt-1 text-sm text-ink-soft">
            <span className="font-medium text-ink">Subject:</span> {subject}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {audience} Nobody gets it twice within {cooldownDays} days.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
          <Users className="size-3.5" /> {recipients} recipient{plural}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setShowPreview((v) => !v)} className={outline}>
          {showPreview ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          {showPreview ? "Hide preview" : "Preview"}
        </button>
        <button type="button" onClick={sendTest} disabled={blocked || busy} className={outline}>
          {testing ? <Loader2 className="size-3.5 animate-spin" /> : <FlaskConical className="size-3.5" />}
          Send test to me
        </button>

        {running ? (
          <>
            <span className="inline-flex h-9 items-center gap-1.5 px-2 text-sm text-ink-soft">
              <Loader2 className="size-3.5 animate-spin" /> Sending… {progress?.sent ?? 0} sent
              {progress?.failed ? `, ${progress.failed} failed` : ""}
            </span>
            <button type="button" onClick={() => (stopRequested.current = true)} className={outline}>
              <Square className="size-3.5" /> Stop
            </button>
          </>
        ) : confirming ? (
          <>
            <button
              type="button"
              onClick={sendAll}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover"
            >
              <Send className="size-3.5" /> Yes, email {recipients} people now
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="h-9 rounded-lg px-3 text-sm font-medium text-ink-soft hover:text-ink"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={blocked || busy || recipients === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover disabled:opacity-50"
          >
            <Send className="size-3.5" /> Send to {recipients} recipient{plural}
          </button>
        )}
      </div>

      {notice && (
        <p
          role="status"
          className={cn(
            "mt-3 rounded-lg border px-3 py-2 text-sm",
            notice.tone === "ok"
              ? "border-success/25 bg-success-soft text-success"
              : "border-danger/25 bg-danger-soft text-danger",
          )}
        >
          {notice.text}
        </p>
      )}

      {showPreview && (
        <iframe
          title={`Preview: ${name}`}
          srcDoc={previewHtml}
          // No scripts, no forms, no top navigation — only our own markup to look at.
          sandbox="allow-same-origin"
          className="mt-4 h-[640px] w-full rounded-xl border border-line bg-white"
        />
      )}
    </section>
  );
}
