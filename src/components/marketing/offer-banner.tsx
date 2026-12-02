"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { track } from "@/lib/analytics";
import { billingPeriodLabel, formatPrice, priceOf } from "@/lib/plans";
import { ENTRY_PLAN, useQuotedCurrency } from "./purchase-popup";

/**
 * The slim announcement bar above the home page's nav — the banner half of the
 * home page's offer, with the purchase popup as the other half.
 *
 * ONE LINE AND A TEXT LINK, NOT A BUTTON. The nav directly below already has
 * the page's green call to action; a second green button stacked on top of it
 * read as a duplicate. Brand blue keeps the bar distinct from the dark hero.
 *
 * Hidden from accounts already on a paid plan. `useAuth()` applies its cached
 * answer before paint, so a returning subscriber does not see it flash.
 *
 * NOTHING HERE IS A CLAIM WE CANNOT BACK: no "limited time" (the prices have no
 * end date, and false urgency is a dark pattern) and no learner counts. The
 * price comes from src/lib/plans.ts, in the currency the server quotes this
 * visitor, and fades in once that answer lands.
 */
export function OfferBanner() {
  const { plan } = useAuth();
  const paid = plan !== null && plan !== "free";
  const currency = useQuotedCurrency(!paid);

  if (paid) return null;

  const from = currency
    ? `${formatPrice(priceOf(ENTRY_PLAN, currency).priceCents, currency)}/${billingPeriodLabel(ENTRY_PLAN)}`
    : null;

  return (
    <div className="bg-brand px-4 py-2.5 text-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-3 text-[13px] sm:text-sm">
        {/* The message: in full on desktop, with the price folded in on phones. */}
        <p className="min-w-0 truncate text-white/85">
          <span className="hidden sm:inline">Unlimited AI band scoring for Writing &amp; Speaking</span>
          <span className="sm:hidden">
            {from ? (
              <>
                AI scoring from <span className="font-semibold text-white">{from}</span>
              </>
            ) : (
              "Unlimited AI scoring"
            )}
          </span>
        </p>

        {/* The price as its own piece on desktop, once the currency is known. */}
        {from && (
          <>
            <span aria-hidden className="hidden h-4 w-px shrink-0 bg-white/30 sm:block" />
            <span className="hidden shrink-0 font-semibold sm:inline">From {from}</span>
          </>
        )}

        <span aria-hidden className="h-4 w-px shrink-0 bg-white/30" />
        <Link
          href="/pricing"
          onClick={() => track("offer_banner_click")}
          className="group inline-flex shrink-0 items-center gap-1 font-semibold underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
        >
          See plans
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
