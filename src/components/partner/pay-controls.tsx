"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { CouponPicker, PlanPicker } from "@/components/partner/plan-picker";
import type { useStudentCheckout } from "@/components/partner/use-student-checkout";
import { bestCoupon, quotesFor, type CouponRate } from "@/lib/partner-pricing";
import { DEFAULT_CURRENCY, PARTNER_DEFAULT_PLAN, type PlanKey } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Plan, coupon, Pay — the one row every payment button in the panel is.
 *
 * THE BEST COUPON IS PRESELECTED. A class holding a deal should not pay list
 * price because it did not touch a dropdown; it can still pick another coupon,
 * or "No coupon". The plan prices re-quote as the coupon changes, and the server
 * re-checks the coupon before opening the order.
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
  const [plan, setPlan] = useState<Exclude<PlanKey, "free">>(PARTNER_DEFAULT_PLAN);
  const [couponId, setCouponId] = useState(() => bestCoupon(coupons, currency)?.id ?? "");

  // A coupon withdrawn since the page loaded drops back to "No coupon" rather
  // than leaving the select on an option that no longer exists.
  const coupon = coupons.find((c) => c.id === couponId) ?? null;
  const quotes = useMemo(() => quotesFor(currency, coupon), [currency, coupon]);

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
        onChange={(p) => setPlan(p as Exclude<PlanKey, "free">)}
        disabled={off}
        ariaLabel={`Plan${forWhom}`}
      />
      {coupons.length > 0 && (
        <CouponPicker
          coupons={coupons}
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
