"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ShieldCheck, Sparkles, X } from "lucide-react";
import { quoteCurrency } from "@/app/actions/pricing";
import { track } from "@/lib/analytics";
import {
  billingPeriodLabel,
  cheapestPlanWith,
  formatPrice,
  isOfferedPlan,
  PLANS,
  priceOf,
  weeklyEquivalentCents,
  type BillingCurrency,
} from "@/lib/plans";

/**
 * The purchase popup: one offer card, opened by two different triggers.
 *
 *  - `visitor` — the home page, once the visitor has shown interest (see
 *    home-purchase-popup.tsx).
 *  - `credits_exhausted` — a signed-in free account with no AI scores left,
 *    on a hub page of the app (see credits-exhausted-popup.tsx).
 *
 * This is the PROACTIVE offer. The submit-time paywall, which appears when a
 * Writing/Speaking answer cannot be scored, is PlanBlockDialog and is unchanged.
 *
 * EVERY FIGURE COMES FROM src/lib/plans.ts, in the currency the server quotes
 * this visitor (`quoteCurrency`), so the popup cannot advertise a price the
 * pricing page or the checkout would not charge. Both buttons lead to /pricing,
 * which stays the one place a plan is bought.
 *
 * At most once per tab session per trigger, and never on arrival: a modal that
 * covers a page the moment it loads is an intrusive interstitial.
 */

export type PurchasePopupVariant = "visitor" | "credits_exhausted";

/**
 * The low-barrier tier the card leads with: the cheapest plan that lifts the
 * AI scoring limit — the same tier the paywall names. Lite today.
 */
export const ENTRY_PLAN = cheapestPlanWith((p) => p.aiScoring);

/** The longer commitment offered underneath, if it is on sale. */
const LONG_PLAN = isOfferedPlan("premium") ? "premium" : null;

/** What every plan from ENTRY_PLAN up includes (the pricing page's own lines). */
const PERKS = [
  "AI band scoring on Writing & Speaking",
  "Unlimited practice questions",
  "Unlimited full mock tests",
  "All 4 skills, every task type",
];

const COPY: Record<PurchasePopupVariant, { eyebrow: string; title: string; lead: string }> = {
  visitor: {
    eyebrow: "Unlimited AI scoring",
    title: "Get every Writing and Speaking answer band-scored",
    lead: "Marked on the four official band criteria in seconds, with what to fix next.",
  },
  credits_exhausted: {
    eyebrow: "Free AI scores used",
    title: "You're out of free AI scores",
    lead:
      "Reading and Listening practice carries on for free. To keep getting Writing " +
      "and Speaking marked on the four band criteria, pick a plan.",
  },
};

/* ------------------------------------------------------------------ *
 * The visitor's currency, asked for once per page load
 * ------------------------------------------------------------------ */

let quote: Promise<BillingCurrency> | null = null;

/**
 * One `quoteCurrency` request shared by the offer banner and this popup — the
 * banner asks on load, so the popup opens on the cached answer. A failed ask is
 * forgotten, so the next caller tries again.
 */
export function quotedCurrency(): Promise<BillingCurrency> {
  if (!quote) {
    quote = quoteCurrency().catch((error: unknown) => {
      quote = null;
      throw error;
    });
  }
  return quote;
}

/** The quoted currency once known; null before, or while `enabled` is false. */
export function useQuotedCurrency(enabled: boolean): BillingCurrency | null {
  const [currency, setCurrency] = useState<BillingCurrency | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    quotedCurrency()
      .then((c) => {
        if (live) setCurrency(c);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [enabled]);
  return enabled ? currency : null;
}

/* ------------------------------------------------------------------ *
 * Once per session
 * ------------------------------------------------------------------ */

/** sessionStorage can throw (storage disabled, some private modes): treat as unseen. */
export function hasSeenOffer(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markOfferSeen(key: string): void {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Without storage it may show again on the next page view; nothing worse.
  }
}

/**
 * The state a trigger needs: call `arm()` when the moment comes, and the popup
 * opens as soon as the currency is known.
 *
 * The currency is asked for at that moment (in the app, where no banner has
 * already asked), so a candidate who never meets the trigger costs no request.
 * If the ask fails, the popup does not open — better than showing someone the
 * wrong currency — and the next trigger tries again.
 */
export function useSessionOffer(sessionKey: string) {
  const [currency, setCurrency] = useState<BillingCurrency | null>(null);
  const [closed, setClosed] = useState(false);
  const requested = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const arm = useCallback(() => {
    if (requested.current || hasSeenOffer(sessionKey)) return;
    requested.current = true;
    quotedCurrency()
      .then((c) => {
        if (alive.current) setCurrency(c);
      })
      .catch(() => {
        requested.current = false;
      });
  }, [sessionKey]);

  const close = useCallback(() => setClosed(true), []);

  return { open: currency !== null && !closed, currency, arm, close };
}

/* ------------------------------------------------------------------ *
 * The card
 * ------------------------------------------------------------------ */

export function PurchasePopup({
  open,
  onClose,
  variant,
  currency,
  sessionKey,
  offerStartFree = false,
}: {
  open: boolean;
  onClose: () => void;
  variant: PurchasePopupVariant;
  /** Null until quoted; the card never renders without it. */
  currency: BillingCurrency | null;
  /** Marked seen when the card is actually on screen, not when it was armed. */
  sessionKey: string;
  /** Guests on the home page get a "start free" way out instead of "not now". */
  offerStartFree?: boolean;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const visible = open && currency !== null;

  const dismiss = useCallback(() => {
    track("purchase_popup_dismiss", { variant });
    onClose();
  }, [onClose, variant]);

  const choose = useCallback(
    (plan: string) => {
      track("purchase_popup_click", { variant, plan });
      onClose();
    },
    [onClose, variant],
  );

  // Once per appearance: count it, spend this session's showing, move focus in.
  useEffect(() => {
    if (!visible) return;
    markOfferSeen(sessionKey);
    track("purchase_popup_shown", { variant });
    closeRef.current?.focus({ preventScroll: true });
  }, [visible, sessionKey, variant]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  // Phones get a bottom sheet, larger screens a centred card. Only evaluated
  // once the popup is open, which is always in the browser.
  const sheet = visible && window.matchMedia("(max-width: 639px)").matches;
  const cardMotion = reduce
    ? {}
    : sheet
      ? {
          initial: { y: "100%" },
          animate: { y: 0 },
          exit: { y: "100%" },
          transition: { type: "spring" as const, damping: 32, stiffness: 320 },
        }
      : {
          initial: { scale: 0.95, y: 16, opacity: 0 },
          animate: { scale: 1, y: 0, opacity: 1 },
          exit: { scale: 0.95, y: 16, opacity: 0 },
          transition: { type: "spring" as const, duration: 0.45, bounce: 0.25 },
        };

  const copy = COPY[variant];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="purchase-popup"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) dismiss();
          }}
        >
          <motion.div
            {...cardMotion}
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-popup-title"
            aria-describedby="purchase-popup-lead"
            className="w-full sm:max-w-md"
          >
            <div className="max-h-[92svh] overflow-y-auto rounded-t-3xl border border-line bg-paper-elev shadow-[var(--shadow-lg)] sm:rounded-2xl">
              {/* Bottom-sheet handle */}
              <div className="flex justify-center pt-3 sm:hidden">
                <div className="h-1 w-10 rounded-full bg-line-strong" />
              </div>

              <div className="flex items-center justify-between px-5 pt-3 sm:px-6 sm:pt-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                  <Sparkles className="size-3.5" />
                  {copy.eyebrow}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={dismiss}
                  aria-label="Close"
                  className="grid size-8 place-items-center rounded-full text-ink-muted transition-colors hover:bg-paper-sunken hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="px-5 pb-6 pt-4 sm:px-6 sm:pb-7">
                <h2
                  id="purchase-popup-title"
                  className="font-serif text-2xl leading-tight tracking-tight text-ink sm:text-[1.7rem]"
                >
                  {copy.title}
                </h2>
                <p id="purchase-popup-lead" className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {copy.lead}
                </p>

                <EntryPrice currency={currency} />

                <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-[13px] leading-snug text-ink-soft">
                      <Check className="mt-0.5 size-4 shrink-0 text-green" />
                      {perk}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/pricing"
                  onClick={() => choose(ENTRY_PLAN)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green px-4 py-3 text-sm font-semibold text-green-ink transition-[filter] hover:brightness-105"
                >
                  Unlock unlimited AI scoring <ArrowRight className="size-4" />
                </Link>

                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
                  <ShieldCheck className="size-3.5 text-green" />
                  Cancel anytime · Academic &amp; General Training
                </p>

                {LONG_PLAN && <LongPlanRow plan={LONG_PLAN} currency={currency} onChoose={choose} />}

                <div className="mt-4 text-center text-xs text-ink-muted">
                  {offerStartFree ? (
                    <>
                      Not ready to pay?{" "}
                      <Link
                        href="/signup"
                        onClick={() => choose("free")}
                        className="font-semibold text-brand underline-offset-2 hover:underline"
                      >
                        Start free
                      </Link>
                      , no card needed.
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={dismiss}
                      className="font-semibold text-ink-soft underline-offset-2 hover:text-ink hover:underline"
                    >
                      Not now, keep practising
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function EntryPrice({ currency }: { currency: BillingCurrency }) {
  const { priceCents } = priceOf(ENTRY_PLAN, currency);
  const period = billingPeriodLabel(ENTRY_PLAN);
  return (
    <div className="mt-5 flex items-end justify-between gap-3 rounded-xl border border-green/40 bg-green-soft/40 px-4 py-3.5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          {PLANS[ENTRY_PLAN].label}
        </p>
        <p className="mt-0.5 flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="font-serif text-4xl tracking-tight text-ink">{formatPrice(priceCents, currency)}</span>
          <span className="text-sm text-ink-muted">/ {period}</span>
        </p>
      </div>
      <p className="pb-1 text-right text-xs text-ink-muted">Renews every {period}</p>
    </div>
  );
}

function LongPlanRow({
  plan,
  currency,
  onChoose,
}: {
  plan: "premium";
  currency: BillingCurrency;
  onChoose: (plan: string) => void;
}) {
  const { priceCents, listPriceCents } = priceOf(plan, currency);
  const perWeek = weeklyEquivalentCents(plan, currency);
  const savePct =
    listPriceCents !== null ? Math.round(((listPriceCents - priceCents) / listPriceCents) * 100) : null;

  return (
    <>
      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-[11px] text-ink-muted">preparing for longer?</span>
        <div className="h-px flex-1 bg-line" />
      </div>
      <Link
        href="/pricing"
        onClick={() => onChoose(plan)}
        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 transition-colors hover:border-brand/50 hover:bg-paper-sunken"
      >
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-ink">
            {PLANS[plan].label} · {billingPeriodLabel(plan)}
            {savePct !== null && savePct > 0 && (
              <span className="rounded-full bg-green/15 px-2 py-0.5 text-[11px] font-semibold text-green">
                Save {savePct}%
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {[
              formatPrice(priceCents, currency),
              perWeek !== null ? `≈ ${formatPrice(perWeek, currency)} a week` : null,
              "study plan & band predictions",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-brand">
          See {PLANS[plan].label}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </>
  );
}
