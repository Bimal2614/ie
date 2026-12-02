"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasSeenOffer, PurchasePopup, useSessionOffer } from "@/components/marketing/purchase-popup";

const SESSION_KEY = "vega_offer_credits_exhausted";

/** Long enough for the page to be read as loaded before anything covers it. */
const DELAY_MS = 3000;

/**
 * The purchase popup for a free account with no AI scores left.
 *
 * ONLY ON A HUB PAGE — one path segment: /dashboard, /practice, /history,
 * /results, /mock-tests, /section-practice, /settings. Never inside a question,
 * a set or a review, where it would land on top of someone's work; the
 * submit-time paywall (PlanBlockDialog) already covers the moment an answer
 * cannot be scored.
 *
 * Once per tab session, a few seconds after the page settles. Who qualifies is
 * decided by the shell from the server's session read, not here.
 */
export function CreditsExhaustedPopup({ eligible }: { eligible: boolean }) {
  const pathname = usePathname() ?? "";
  const onHub = pathname.split("/").filter(Boolean).length <= 1;
  const offer = useSessionOffer(SESSION_KEY);
  const { arm } = offer;
  const quoted = offer.currency !== null;

  useEffect(() => {
    if (!eligible || !onHub || quoted || hasSeenOffer(SESSION_KEY)) return;
    const timer = window.setTimeout(arm, DELAY_MS);
    return () => window.clearTimeout(timer);
    // `pathname` re-arms the timer on each hub page visited, so a failed
    // currency request gets another try on the next one.
  }, [eligible, onHub, quoted, arm, pathname]);

  return (
    <PurchasePopup
      open={offer.open && eligible && onHub}
      onClose={offer.close}
      variant="credits_exhausted"
      currency={offer.currency}
      sessionKey={SESSION_KEY}
    />
  );
}
