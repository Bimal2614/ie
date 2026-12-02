"use server";

import { resolveBillingCurrency } from "@/lib/payments/region";
import type { BillingCurrency } from "@/lib/plans";

/**
 * The currency this visitor is quoted in, for a price shown OUTSIDE /pricing.
 *
 * The purchase popup renders on the home page, which is static: the server that
 * built it had no request, so no CDN country header to read. Asking here puts
 * the popup's figure through the same `resolveBillingCurrency` the pricing page
 * and the checkout use, so a visitor in Dubai is not shown rupees in the popup
 * and then dollars one click later.
 *
 * Public on purpose — it reads nothing but the caller's own request headers and
 * returns one of two currency codes.
 */
export async function quoteCurrency(): Promise<BillingCurrency> {
  return resolveBillingCurrency();
}
