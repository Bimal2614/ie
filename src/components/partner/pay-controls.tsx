"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { CouponPicker, PlanPicker } from "@/components/partner/plan-picker";
import type { useStudentCheckout } from "@/components/partner/use-student-checkout";
import { bestCoupon, couponsFor, quotesFor, type CouponRate } from "@/lib/partner-pricing";
import { DEFAULT_CURRENCY, PARTNER_DEFAULT_PLAN, type PartnerPlan } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Plan, coupon, Pay — the one row every payment button in the panel is.
 *
 * THE BEST COUPON IS PRESELECTED, PER PLAN. Each coupon discounts one plan, so
 * the coupon list shows only the chosen plan's coupons, and switching plan
 * switches to that plan's best one. A class holding a deal should not pay list
 * price because it did not touch a dropdown; it can still pick another coupon,
 * or "No coupon". The server re-checks the coupon, and its plan, before opening
 * the order.
 */
export function PayControls({
  studentId,
  coupons,
  checkout,
  label,
  disabled,
  studentName,
  compact,
}: {
  studentId: string;
  /** The class's live coupons, from `partnerContext`. */
  coupons: CouponRate[];
  checkout: ReturnType<typeof useStudentCheckout>;
  label: string;
  disabled?: boolean;
  /** For screen readers when several rows of these share a page. */
  studentName?: string;
  compact?: boolean;
}) {
  const currency = DEFAULT_CURRENCY;
  const [plan, setPlan] = useState<PartnerPlan>(PARTNER_DEFAULT_PLAN);
  const [couponId, setCouponId] = useState(() => bestCoupon(coupons, PARTNER_DEFAULT_PLAN, currency)?.id ?? "");

  // A coupon withdrawn since the page loaded — or one for another plan — drops
  // back to "No coupon" rather than leaving the select on an option that no
  // longer applies.
  const planCoupons = useMemo(() => couponsFor(coupons, plan), [coupons, plan]);
  const coupon = planCoupons.find((c) => c.id === couponId) ?? null;
  const quotes = useMemo(() => quotesFor(currency, coupons, plan, coupon), [currency, coupons, plan, coupon]);

  function choosePlan(next: PartnerPlan) {
    setPlan(next);
    setCouponId(bestCoupon(coupons, next, currency)?.id ?? "");
  }

  const busy =
    checkout.activeStudentId === studentId &&
    (checkout.phase === "opening" || checkout.phase === "confirming");
  const off = disabled || busy;
  const forWhom = studentName ? ` for ${studentName}` : "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <PlanPicker
        quotes={quotes}
        value={plan}
        onChange={(p) => choosePlan(p as PartnerPlan)}
        disabled={off}
        ariaLabel={`Plan${forWhom}`}
      />
      {planCoupons.length > 0 && (
        <CouponPicker
          coupons={planCoupons}
          currency={currency}
          value={coupon?.id ?? ""}
          onChange={setCouponId}
          disabled={off}
          ariaLabel={`Coupon${forWhom}`}
          className={compact ? "max-w-44" : undefined}
        />
      )}
      <button
        type="button"
        disabled={off}
        onClick={() => checkout.open(studentId, plan, currency, coupon?.id ?? null)}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover disabled:opacity-50",
          compact ? "px-3" : "px-4",
        )}
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />}
        {label}
      </button>
    </div>
  );
}
