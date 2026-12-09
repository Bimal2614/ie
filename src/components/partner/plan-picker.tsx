"use client";

import { Ticket } from "lucide-react";

import {
  DISCOUNTED_PLANS,
  quoteFor,
  savingOf,
  type CouponRate,
  type Quote,
} from "@/lib/partner-pricing";
import { formatDate } from "@/lib/format-date";
import { formatPrice, PLANS, type BillingCurrency } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Choosing a plan to pay for, and the coupon to pay for it with.
 *
 * The prices come from `quoteFor` — the same pure function the server calls
 * when it opens the order — over coupons the server handed down. The server
 * re-reads the coupon from the database before charging, so a number shown
 * here can be refused, but never undercut.
 */

const CONTROL =
  "h-9 rounded-lg border border-line bg-paper-elev px-2.5 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-50";

/**
 * A native <option> cannot carry a strikethrough, so the discounted price is
 * spelled out instead: "Premium · ₹2,599 (was ₹2,999)". The struck-through version
 * lives on the coupons card, where it can be styled.
 */
function label(q: Quote): string {
  const paid = formatPrice(q.payableCents, q.currency);
  if (q.discountCents === 0) return `${PLANS[q.plan].label} · ${paid} · ${q.term}`;
  return `${PLANS[q.plan].label} · ${paid} (was ${formatPrice(q.listCents, q.currency)}) · ${q.term}`;
}

export function PlanPicker({
  quotes,
  value,
  onChange,
  disabled,
  ariaLabel = "Plan",
  className,
}: {
  quotes: Quote[];
  value: string;
  onChange: (plan: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(CONTROL, className)}
    >
      {quotes.map((q) => (
        <option key={q.plan} value={q.plan}>
          {label(q)}
        </option>
      ))}
    </select>
  );
}

const DISCOUNTED_LABEL = DISCOUNTED_PLANS.map((p) => PLANS[p].label).join(" & ");

/** "ILDS25 · ₹400 off Premium". */
function couponLabel(c: CouponRate, currency: BillingCurrency): string {
  const off = c.amountCents[currency];
  return off ? `${c.code} · ${formatPrice(off, currency)} off ${DISCOUNTED_LABEL}` : `${c.code} · not valid in ${currency}`;
}

/**
 * The coupons this class holds, plus "No coupon". `value` is a coupon id, or
 * "" for none.
 */
export function CouponPicker({
  coupons,
  currency,
  value,
  onChange,
  disabled,
  ariaLabel = "Coupon",
  className,
}: {
  coupons: CouponRate[];
  currency: BillingCurrency;
  value: string;
  onChange: (couponId: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(CONTROL, className)}
    >
      <option value="">No coupon</option>
      {coupons.map((c) => (
        <option key={c.id} value={c.id}>
          {couponLabel(c, currency)}
        </option>
      ))}
    </select>
  );
}

/**
 * "Your coupons" — shown only to a class that holds at least one live coupon.
 *
 * Absent entirely otherwise, rather than rendered as "no coupons": a panel that
 * mentions discounts to everyone invites the question of how to get one from
 * every partner who does not have one.
 */
export function CouponsCard({ coupons, currency }: { coupons: CouponRate[]; currency: BillingCurrency }) {
  if (coupons.length === 0) return null;

  return (
    <section className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-4">
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand">
        <Ticket className="size-4" /> Your coupons
        <span className="font-normal text-ink-muted">· choose one next to the Pay button</span>
      </p>
      <ul className="mt-3 space-y-2">
        {coupons.map((c) => {
          const quotes = DISCOUNTED_PLANS.map((p) => quoteFor(p, currency, c)).filter((q) => q.discountCents > 0);
          const ends = c.endsAt ? formatDate(c.endsAt) : null;
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              <span className="rounded-full bg-paper-elev px-2 py-0.5 text-xs font-semibold text-brand">
                {c.code}
              </span>
              {quotes.length === 0 ? (
                <span className="text-ink-muted">Not valid for payments in {currency}</span>
              ) : (
                quotes.map((q) => (
                  <span key={q.plan}>
                    <span className="font-medium">{PLANS[q.plan].label}</span>{" "}
                    <span className="font-semibold tabular-nums">{formatPrice(q.payableCents, q.currency)}</span>{" "}
                    <span className="text-ink-muted line-through tabular-nums">
                      {formatPrice(q.listCents, q.currency)}
                    </span>{" "}
                    <span className="text-xs text-ink-muted">
                      save {formatPrice(savingOf(q), q.currency)} per student
                    </span>
                  </span>
                ))
              )}
              {ends && <span className="text-xs text-ink-muted">· ends {ends}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
