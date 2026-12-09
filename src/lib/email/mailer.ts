import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env, isEmailConfigured, isProd } from "@/lib/env";
import { alert } from "@/lib/monitoring/alert";

/**
 * SMTP mailer (provider-agnostic — SES, Mailgun, Postmark, Gmail, Resend-SMTP…).
 * Cached transport. If SMTP isn't configured, sends are skipped (and the link
 * is logged in dev) so verification/reset flows still work end-to-end locally.
 */
let cached: Transporter | null = null;

function transport(): Transporter {
  if (cached) return cached;
  cached = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // implicit TLS on 465; STARTTLS otherwise
    auth: { user: env.SMTP_USER!, pass: env.SMTP_PASS! },
  });
  return cached;
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  /**
   * Who a reply should go to, when that is not us.
   *
   * Only one caller needs it so far: the partner lead sent to ADMIN_EMAILS,
   * where the useful reply is to the class that applied, not to the no-reply
   * From: address. Left unset everywhere else, which keeps the default.
   */
  replyTo?: string;
  /**
   * Extra message headers. Marketing campaigns set `List-Unsubscribe` here so
   * mail clients can show their own unsubscribe button; transactional mail
   * leaves it unset.
   */
  headers?: Record<string, string>;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  if (!isEmailConfigured()) {
    console.warn(`[email] SMTP not configured: skipped "${opts.subject}" to ${opts.to}`);
    // Outside production, print the plain-text body. It carries the reset link,
    // so password recovery is testable end to end with no SMTP account. Never in
    // production, where this would put single-use tokens into the server logs.
    if (!isProd) console.warn(`[email] would have sent:\n${opts.text}`);
    return { ok: true, skipped: true };
  }
  try {
    await transport().sendMail({
      from: env.EMAIL_FROM!,
      to: opts.to,
      replyTo: opts.replyTo,
      headers: opts.headers,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    });
    return { ok: true };
  } catch (e) {
    console.error("[email] send failed:", e);
    // No recipient address: it is PII, and the subject says which mail it was.
    await alert({
      source: "email",
      title: `Email send failed: "${opts.subject}"`,
      error: e,
      hint: "📧 SMTP rejected or unreachable — verification and reset emails are not arriving. Check SMTP_* credentials and the provider's sending limits.",
      key: "email|send-failed",
    });
    return { ok: false, error: e instanceof Error ? e.message : "send failed" };
  }
}
