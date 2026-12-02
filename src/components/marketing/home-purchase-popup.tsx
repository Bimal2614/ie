"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { hasSeenOffer, PurchasePopup, useSessionOffer } from "./purchase-popup";

const SESSION_KEY = "vega_offer_home";

/**
 * The home page's purchase popup — opened on ENGAGEMENT, never on arrival.
 *
 * Two triggers, whichever comes first:
 *  - the visitor scrolls past the first full screen (everyone, and the only
 *    signal on a phone);
 *  - on desktop, the cursor leaves through the top of the window (heading for
 *    the tab bar or the address bar).
 *
 * Once per tab session, and never for an account already on a paid plan. The
 * plan comes from `useAuth()` because the home page is static; until the probe
 * answers, the visitor is treated as a guest, and the render-time `!paid` check
 * below still hides the card if the answer lands after the trigger fired.
 */
export function HomePurchasePopup() {
  const { authenticated, plan } = useAuth();
  const paid = plan !== null && plan !== "free";
  const offer = useSessionOffer(SESSION_KEY);
  const { arm } = offer;
  // Quoted = about to open (or open). Until then the listeners stay on, so a
  // currency request that failed is simply retried on the next trigger;
  // `arm()` ignores repeat calls while one is in flight.
  const quoted = offer.currency !== null;

  useEffect(() => {
    if (paid || quoted || hasSeenOffer(SESSION_KEY)) return;

    function onMouseOut(e: MouseEvent) {
      if (e.clientY <= 0 && !e.relatedTarget) arm();
    }
    function onScroll() {
      if (window.scrollY > window.innerHeight) arm();
    }

    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
    };
  }, [paid, quoted, arm]);

  return (
    <PurchasePopup
      open={offer.open && !paid}
      onClose={offer.close}
      variant="visitor"
      currency={offer.currency}
      sessionKey={SESSION_KEY}
      offerStartFree={authenticated !== true}
    />
  );
}
