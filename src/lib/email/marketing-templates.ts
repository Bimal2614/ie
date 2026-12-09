/**
 * Marketing email templates — the admin Emails screen sends these
 * (src/lib/campaigns.ts). Transactional mail lives in ./templates.ts.
 *
 * Same rules as there: inline styles only (email clients strip <style> and
 * classes), every dynamic value escaped, and a plain-text part for each.
 * Different layout, because a promotion has to earn the open: a brand header,
 * a short list of what is on offer, one button.
 *
 * EVERY ONE CARRIES AN UNSUBSCRIBE LINK in the footer. The send path refuses
 * to run without one (src/lib/email/unsubscribe.ts), so a template cannot be
 * written without the slot for it.
 */

import { escapeHtml as esc } from "@/lib/email/templates";
import { PLANS } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

const BRAND = "#104094"; // = the app's --brand token
const GREEN = "#16a34a";
const LOGO = `${SITE_URL}/brand/logo-128.png`;

export type MarketingRecipient = {
  /** The account's display name, as stored. Only the first word is used. */
  name: string;
  unsubscribeUrl: string;
};

export type RenderedEmail = { subject: string; html: string; text: string };

/** "Priya Shah" → "Priya". A blank name reads "there", as in "Hi there". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}

function layout(raw: {
  /** Inbox preview text, shown after the subject. Never rendered in the body. */
  preheader: string;
  heading: string;
  intro: string;
  paragraphs: string[];
  listTitle: string;
  list: string[];
  ctaLabel: string;
  ctaUrl: string;
  /** Small print under the button. */
  note?: string;
  unsubscribeUrl: string;
}): string {
  const items = raw.list
    .map(
      (item) => `<tr>
          <td width="28" valign="top" style="padding:0 0 10px">
            <span style="display:inline-block;width:20px;height:20px;line-height:20px;border-radius:10px;background:#dcfce7;color:${GREEN};font-size:12px;font-weight:700;text-align:center">&#10003;</span>
          </td>
          <td style="padding:1px 0 10px;font-size:14px;line-height:1.5;color:#1a202c">${esc(item)}</td>
        </tr>`,
    )
    .join("");
  const paragraphs = raw.paragraphs
    .map((p) => `<p style="font-size:15px;line-height:1.65;color:#4a5568;margin:0 0 16px">${esc(p)}</p>`)
    .join("");
  const note = raw.note
    ? `<p style="font-size:12px;line-height:1.6;color:#718096;margin:14px 0 0">${esc(raw.note)}</p>`
    : "";

  return `<!doctype html><html><body style="margin:0;background:#f5f5f4;padding:24px 12px;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#1a202c">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(raw.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #e7e5e4;border-radius:16px;overflow:hidden">
      <tr><td style="background:${BRAND};padding:28px 32px 30px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="padding-right:10px"><img src="${LOGO}" width="30" height="30" alt="" style="display:block;border:0;background:#fff;border-radius:8px;padding:3px"></td>
          <td style="font-size:17px;font-weight:700;color:#fff">IELTSVega</td>
        </tr></table>
        <h1 style="font-size:24px;line-height:1.3;color:#fff;margin:22px 0 10px">${esc(raw.heading)}</h1>
        <p style="font-size:15px;line-height:1.6;color:#dbe4f5;margin:0">${esc(raw.intro)}</p>
      </td></tr>
      <tr><td style="padding:28px 32px 4px">
        ${paragraphs}
        <p style="font-size:13px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;color:${BRAND};margin:8px 0 12px">${esc(raw.listTitle)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px">${items}</table>
        <a href="${esc(raw.ctaUrl)}" style="display:inline-block;background:${GREEN};color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 26px;border-radius:10px">${esc(raw.ctaLabel)}</a>
        ${note}
      </td></tr>
      <tr><td style="padding:24px 32px 28px">
        <hr style="border:none;border-top:1px solid #e7e5e4;margin:0 0 16px">
        <p style="font-size:12px;line-height:1.6;color:#a0aec0;margin:0">You're receiving this because you have an IELTSVega account. Don't want these emails? <a href="${esc(raw.unsubscribeUrl)}" style="color:#718096;text-decoration:underline">Unsubscribe</a>. Account emails, like password resets, will still reach you.</p>
      </td></tr>
    </table>
    <p style="font-size:11px;color:#a0aec0;margin:16px 0 0">© IELTSVega · Practise IELTS online</p>
  </td></tr></table>
</body></html>`;
}

function textFooter(unsubscribeUrl: string): string {
  return `—\nYou're receiving this because you have an IELTSVega account.\nUnsubscribe: ${unsubscribeUrl}`;
}

/* ------------------------------------------------------------------ *
 * Out of free AI scores → Premium
 * ------------------------------------------------------------------ */

/** "3 months", read from the plan so the email never promises a different term. */
function premiumTerm(): string {
  const term = PLANS.premium.billingTerm;
  if (!term) return "";
  return `${term.count} ${term.unit}${term.count === 1 ? "" : "s"}`;
}

export function creditsExhaustedEmail(r: MarketingRecipient): RenderedEmail {
  const name = firstName(r.name);
  const pricingUrl = `${SITE_URL}/pricing`;
  const term = premiumTerm();
  const list = [
    "Unlimited Writing and Speaking band scores, criterion by criterion",
    "Unlimited full-length mock tests, timed like the real exam",
    "Priority scoring, so your feedback comes back first",
    "Band-prediction reports and a personalised weekly study plan",
    "Unlimited Reading and Listening practice",
  ];
  const paragraphs = [
    "You've already seen what examiner-style feedback does: it shows exactly where a band is won and lost. The candidates who improve fastest keep that going, writing and speaking a little every day until the exam.",
    "Premium keeps the feedback coming, with no limits.",
  ];
  const note = `Premium covers ${term}, enough to prepare properly for test day. Prefer something shorter? Lite and Pro are on the pricing page too.`;

  return {
    subject: "You've used all your free AI scores. Keep your momentum going",
    html: layout({
      preheader: "Unlimited Writing and Speaking scores, mock tests and a study plan with Premium.",
      heading: `${name}, you've used all your free AI scores`,
      intro: "Nice work. Every free Writing and Speaking score on your account has been used, so don't let your progress stall now.",
      paragraphs,
      listTitle: "With Premium you get",
      list,
      ctaLabel: "Upgrade to Premium",
      ctaUrl: pricingUrl,
      note,
      unsubscribeUrl: r.unsubscribeUrl,
    }),
    text: `Hi ${name},

You've used every free Writing and Speaking score on your IELTSVega account. Nice work, and don't let your progress stall now.

${paragraphs.join("\n\n")}

With Premium you get:
${list.map((i) => `- ${i}`).join("\n")}

Upgrade to Premium: ${pricingUrl}

${note}

${textFooter(r.unsubscribeUrl)}`,
  };
}

/* ------------------------------------------------------------------ *
 * Started, then went quiet → come back
 * ------------------------------------------------------------------ */

export function missYouEmail(r: MarketingRecipient): RenderedEmail {
  const name = firstName(r.name);
  const practiceUrl = `${SITE_URL}/practice`;
  /*
   * Reading and Listening only: they are on every plan, free included, so
   * nobody is sent to a section that turns out to be locked for them.
   */
  const list = [
    "A Reading passage, about 20 minutes",
    "A Listening part, about 10 minutes",
    "Then look at your results to see which question types cost you marks",
  ];
  const paragraphs = [
    "You made a good start on IELTSVega, and the hardest part is already behind you. Now is the time to build on it.",
    "A little practice every day does more for your band than one long session a week. Pick one short task today and you're back on track.",
  ];

  return {
    subject: "We're missing you! Let's get back to your IELTS practice",
    html: layout({
      preheader: "One short Reading or Listening task today gets you back on track.",
      heading: `We're missing you, ${name} 👋`,
      intro: "It's been a few days since your last practice session.",
      paragraphs,
      listTitle: "Pick up with something quick",
      list,
      ctaLabel: "Start practising",
      ctaUrl: practiceUrl,
      unsubscribeUrl: r.unsubscribeUrl,
    }),
    text: `Hi ${name},

We're missing you! It's been a few days since your last practice session.

${paragraphs.join("\n\n")}

Pick up with something quick:
${list.map((i) => `- ${i}`).join("\n")}

Start practising: ${practiceUrl}

${textFooter(r.unsubscribeUrl)}`,
  };
}
