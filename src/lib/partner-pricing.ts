import {
  formatPrice,
  PARTNER_PLANS,
  PLANS,
  priceFor,
  termInWords,
  type BillingCurrency,
  type PartnerPlan,
} from "@/lib/plans";

/**
 * What a partner pays, and what it would have cost at list.
 *
 * PURE AND CLIENT-SAFE ON PURPOSE. The panel renders "₹2,599, was ₹2,999" and the
 * order is opened for ₹2,599 — and both numbers come from this one function, so
 * the price a class is shown and the price its card is asked for cannot drift
 * apart. The server still computes the amount it sends to Razorpay itself; the
 * browser never names a price, it only renders one.
 */

/**
 * A live coupon a partner may apply: assigned to the class, active, and not
 * past its end date (see `rateOf` in src/lib/partners.ts).
 *
 * A fixed amount off per currency, in minor units. NULL for a currency means
 * the coupon gives nothing off in it — a class paying in USD on a rupees-only
 * deal pays list.
 */
export type CouponRate = {
  id: string;
  code: string;
  /** The one plan this coupon discounts. Every other plan is sold at list. */
  plan: PartnerPlan;
  amountCents: Record<BillingCurrency, number | null>;
  endsAt: Date | null;
};

/** The coupon applied to one order. NULL means list price. */
export type PartnerRate = CouponRate | null;

export type Quote = {
  plan: PartnerPlan;
  currency: BillingCurrency;
  /** What the plan costs everyone else, in minor units. */
  listCents: number;
  /** What this partner pays, in minor units. Equal to `listCents` at list. */
  payableCents: number;
  /** What the rate takes off, in minor units. 0 at list — so callers can branch on one field. */
  discountCents: number;
  code: string | null;
  /** "1 month", "3 months" — what one seat buys. */
  term: string;
};

/**
 * Minor units per major unit. 100 for both currencies we sell in, which is why
 * rounding to a whole rupee and to a whole dollar is the same arithmetic.
 */
const MINOR = 100;

/**
 * Take a fixed amount off a price.
 *
 * The floor of 1 major unit exists so a rate can never produce an order of
 * zero, which Razorpay rejects outright. The coupon form refuses an amount at or
 * above its plan's price, so this is unreachable with today's prices; it is
 * here because a price cut could reach it.
 */
export function applyRate(listCents: number, offCents: number): number {
  if (offCents <= 0) return listCents;
  return Math.max(MINOR, listCents - offCents);
}

export function quoteFor(plan: PartnerPlan, currency: BillingCurrency, rate: PartnerRate): Quote {
  const listCents = priceFor(plan, currency);
  // A coupon only ever touches its own plan: a Pro deal leaves Premium at list.
  const offCents = rate?.plan === plan ? (rate.amountCents[currency] ?? 0) : 0;
  const payableCents = applyRate(listCents, offCents);
  return {
    plan,
    currency,
    listCents,
    payableCents,
    discountCents: listCents - payableCents,
    // Only a coupon that actually took something off is named on the order —
    // a coupon for another plan changed nothing and is not "used".
    code: payableCents < listCents ? (rate?.code ?? null) : null,
    term: termInWords(PLANS[plan].billingTerm!),
  };
}

/**
 * Every plan a partner can buy, priced for this partner. What the plan picker
 * renders from.
 *
 * `chosen` is the plan currently selected and `rate` the coupon picked for
 * it. Every OTHER plan is quoted at its own best coupon — the one the checkout
 * would preselect if the class switched to it — so the price an option shows is
 * the price it will actually cost once chosen.
 */
export function quotesFor(
  currency: BillingCurrency,
  coupons: readonly CouponRate[],
  chosen: PartnerPlan,
  rate: PartnerRate,
): Quote[] {
  return PARTNER_PLANS.map((plan) =>
    quoteFor(plan, currency, plan === chosen ? rate : bestCoupon(coupons, plan, currency)),
  );
}

/** The coupons that apply to this plan. What the coupon dropdown lists. */
export function couponsFor(coupons: readonly CouponRate[], plan: PartnerPlan): CouponRate[] {
  return coupons.filter((c) => c.plan === plan);
}

/**
 * The coupon that saves the most on this plan in this currency, or null when
 * none saves anything. What the checkout preselects, so a class holding a deal
 * is never charged list price just because it did not open a dropdown.
 */
export function bestCoupon(
  coupons: readonly CouponRate[],
  plan: PartnerPlan,
  currency: BillingCurrency,
): CouponRate | null {
  let best: CouponRate | null = null;
  for (const c of coupons) {
    if (c.plan !== plan) continue;
    const off = c.amountCents[currency] ?? 0;
    if (off > 0 && off > (best?.amountCents[currency] ?? 0)) best = c;
  }
  return best;
}

/** What the class saves on one seat — for the "you save ₹400" line. */
export function savingOf(quote: Quote): number {
  return quote.discountCents;
}

/** "₹400 off · $5 off Premium" — how a coupon reads on the admin screens. */
export function describeRate(amounts: {
  plan: PartnerPlan;
  amountInrCents: number;
  amountUsdCents: number | null;
}): string {
  const inr = `${formatPrice(amounts.amountInrCents, "INR")} off`;
  const both = amounts.amountUsdCents ? `${inr} · ${formatPrice(amounts.amountUsdCents, "USD")} off` : inr;
  return `${both} ${planLabel(amounts.plan)}`;
}

/** "Pro (1 month)" — a plan named with its term, so a coupon never leaves the
 *  class guessing which seat it is for. */
export function planLabel(plan: PartnerPlan): string {
  return `${PLANS[plan].label} (${termInWords(PLANS[plan].billingTerm!)})`;
}
