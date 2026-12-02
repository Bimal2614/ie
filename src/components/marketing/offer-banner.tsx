"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { track } from "@/lib/analytics";
import {
  billingPeriodLabel,
  formatPrice,
  OFFERED_PLANS,
  priceOf,
  type BillingCurrency,
} from "@/lib/plans";
import { ENTRY_PLAN, useQuotedCurrency } from "./purchase-popup";

/**
 * The thin offer strip above the home page's nav — the banner half of the
 * home page's offer, with the purchase popup as the other half.
 *
 * Hidden from accounts already on a paid plan. `useAuth()` applies its cached
 * answer before paint, so a returning subscriber does not see it flash.
 *
 * NOTHING HERE IS A CLAIM WE CANNOT BACK. No "limited time" (the prices have no
 * end date, and false urgency is a dark pattern), and no learner counts or
 * ratings: the home page's stats are still placeholders. The price and the
 * saving come from src/lib/plans.ts, in the currency the server quotes this
 * visitor, and appear once that answer lands.
 */

const PROOFS = [
  "AI band scores for Writing & Speaking in seconds",
  "Unlimited full mock tests on real 2026 timing",
  "Every task type, Academic & General Training",
  "Cancel anytime, no lock-in",
];

const ROTATE_MS = 3400;

/** Biggest saving any offered plan shows against its struck list price, in %. */
function maxSavingPct(currency: BillingCurrency): number {
  let best = 0;
  for (const plan of OFFERED_PLANS) {
    const { priceCents, listPriceCents } = priceOf(plan, currency);
    if (listPriceCents) best = Math.max(best, Math.round(((listPriceCents - priceCents) / listPriceCents) * 100));
  }
  return best;
}

function useRotatingText(items: string[], paused: boolean) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (paused || items.length < 2) return;
    let fade: number | undefined;
    const id = window.setInterval(() => {
      setVisible(false);
      fade = window.setTimeout(() => {
        setIndex((i) => (i + 1) % items.length);
        setVisible(true);
      }, 300);
    }, ROTATE_MS);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(fade);
    };
  }, [items.length, paused]);

  return { text: items[index % items.length], visible };
}

export function OfferBanner() {
  const { plan } = useAuth();
  const paid = plan !== null && plan !== "free";
  const reduce = useReducedMotion();
  const currency = useQuotedCurrency(!paid);

  const from = currency
    ? `${formatPrice(priceOf(ENTRY_PLAN, currency).priceCents, currency)}/${billingPeriodLabel(ENTRY_PLAN)}`
    : null;
  const saving = currency ? maxSavingPct(currency) : 0;

  const proofs = useMemo(
    () => (saving > 0 ? [...PROOFS, `Save up to ${saving}% on longer plans`] : PROOFS),
    [saving],
  );
  const { text, visible } = useRotatingText(proofs, !!reduce);

  if (paid) return null;

  return (
    <div className="border-b border-white/10 bg-paper-strong px-3 py-2 text-white sm:px-5">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 sm:gap-5">
        {/* Badge + price anchor (desktop) */}
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green/15 px-2.5 py-1 ring-1 ring-green/30">
            <span className="size-1.5 rounded-full bg-green motion-safe:animate-pulse" />
            <span className="whitespace-nowrap text-[10.5px] font-bold uppercase tracking-[0.14em] text-green">
              Unlimited AI scoring
            </span>
          </span>
          <span
            className="whitespace-nowrap text-[13px] font-semibold transition-opacity duration-300"
            style={{ opacity: from ? 1 : 0 }}
          >
            {from ? `From ${from}` : " "}
          </span>
        </div>

        {/* Rotating proof (desktop) */}
        <p
          className="hidden min-w-0 flex-1 truncate text-center text-[13px] text-white/65 transition-opacity duration-300 sm:block"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {text}
        </p>

        {/* One line (mobile) */}
        <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px] font-semibold sm:hidden">
          <span className="size-1.5 shrink-0 rounded-full bg-green motion-safe:animate-pulse" />
          <span className="truncate">{from ? `Unlimited AI scoring from ${from}` : "Unlimited AI band scoring"}</span>
        </p>

        <Link
          href="/pricing"
          onClick={() => track("offer_banner_click")}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green px-3.5 py-1.5 text-[13px] font-semibold text-green-ink transition-[filter] hover:brightness-105 sm:px-4"
        >
          See plans
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
