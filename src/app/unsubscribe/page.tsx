import type { Metadata } from "next";
import Link from "next/link";
import { MailX } from "lucide-react";

import { unsubscribeAction } from "@/app/actions/unsubscribe";
import { LogoMark } from "@/components/ui/logo";
import { SUPPORT_EMAIL } from "@/lib/brand-links";
import { isUnsubscribed, verifyUnsubscribe } from "@/lib/email/unsubscribe";

export const metadata: Metadata = { title: "Unsubscribe · IELTSVega", robots: { index: false } };

/**
 * Where the unsubscribe link in a marketing email lands.
 *
 * A BUTTON, NOT AN OPT-OUT ON LOAD. Mail scanners and link previewers open
 * every URL in a message, and an unsubscribe that fired on GET would quietly
 * opt out people who never clicked anything.
 */
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const u = typeof params.u === "string" ? params.u : null;
  const t = typeof params.t === "string" ? params.t : null;
  const done = params.done === "1";
  const valid = verifyUnsubscribe(u, t);
  const already = valid && u ? await isUnsubscribed(u) : false;

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper-elev p-7 shadow-sm">
        <Link href="/" className="mb-6 inline-flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-lg font-semibold tracking-tight">IELTSVega</span>
        </Link>

        {done || already ? (
          <>
            <h1 className="display text-xl">You&apos;re unsubscribed</h1>
            <p className="mt-2 text-sm text-ink-muted">
              We won&apos;t send you marketing emails any more. Account emails, like password resets,
              will still reach you.
            </p>
          </>
        ) : valid ? (
          <>
            <h1 className="display text-xl">Unsubscribe from IELTSVega emails?</h1>
            <p className="mt-2 text-sm text-ink-muted">
              You&apos;ll stop getting tips, reminders and offers from us. Account emails, like password
              resets, will still reach you.
            </p>
            <form action={unsubscribeAction} className="mt-5">
              <input type="hidden" name="u" value={u ?? ""} />
              <input type="hidden" name="t" value={t ?? ""} />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover"
              >
                <MailX className="size-4" /> Unsubscribe
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="display text-xl">This link isn&apos;t valid</h1>
            <p className="mt-2 text-sm text-ink-muted">
              Use the unsubscribe link from the email itself, or write to{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-brand hover:underline">
                {SUPPORT_EMAIL}
              </a>{" "}
              and we&apos;ll take you off the list.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
