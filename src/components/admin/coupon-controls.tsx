"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Loader2, Pause, Pencil, Play, Ticket, Trash2 } from "lucide-react";

import {
  createCouponAction,
  deleteCouponAction,
  setCouponStatusAction,
  updateCouponAction,
} from "@/app/actions/admin-partners";
import { cardClass } from "@/components/dashboard/ui";
import { planLabel } from "@/lib/partner-pricing";
import { formatPrice, PARTNER_PLANS, priceFor, type PartnerPlan } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Creating, editing, switching off and deleting coupons.
 *
 * NONE OF IT REWRITES A SALE. Seats already paid for keep the price and the
 * code they were sold under — `partner_payments` froze both — so an edit or a
 * delete only changes what the classes holding the coupon are quoted next.
 */

const field =
  "h-9 w-full rounded-lg border border-line bg-paper-elev px-3 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15";

const outline =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold transition-colors disabled:opacity-50";

/** A coupon as the edit form needs it: whole rupees/dollars, a yyyy-mm-dd end date. */
export type CouponFormValues = {
  id: string;
  code: string;
  plan: PartnerPlan;
  amountInr: number;
  amountUsd: number | null;
  endsAt: string;
  note: string;
};

function CouponForm({ coupon, onDone }: { coupon?: CouponFormValues; onDone: () => void }) {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const editing = Boolean(coupon);
  const idp = coupon ? `c-${coupon.id}-` : "new-";
  // Drives the amount labels and the browser's own max, so the ceiling the
  // admin sees moves with the plan they pick. The server re-checks it.
  const [plan, setPlan] = useState<PartnerPlan>(coupon?.plan ?? "premium");
  const maxInr = priceFor(plan, "INR") / 100 - 1;
  const maxUsd = priceFor(plan, "USD") / 100 - 1;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setErrors({});
    setError(null);

    const input = {
      code: data.get("code"),
      plan: data.get("plan"),
      amountInr: data.get("amountInr"),
      amountUsd: data.get("amountUsd"),
      endsAt: data.get("endsAt") ?? undefined,
      note: data.get("note") ?? undefined,
    };

    startTransition(async () => {
      const result = coupon ? await updateCouponAction(coupon.id, input) : await createCouponAction(input);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        setError(result.error ?? null);
        return;
      }
      onDone();
    });
  }

  return (
    <form onSubmit={onSubmit} className={cn(cardClass, "w-full space-y-4 p-5")}>
      <div>
        <h2 className="font-semibold text-ink">{editing ? `Edit ${coupon!.code}` : "New coupon"}</h2>
        {editing && (
          <p className="mt-0.5 text-xs text-ink-muted">
            Applies to the next payment of every class holding it. Seats already paid for keep their price.
          </p>
        )}
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <label htmlFor={`${idp}code`} className="text-sm font-medium text-ink">
            Code
          </label>
          <input
            id={`${idp}code`}
            name="code"
            required
            defaultValue={coupon?.code}
            placeholder="ILDS25"
            className={cn(field, "mt-1.5 uppercase")}
          />
          {errors.code?.[0] && <p className="mt-1 text-xs text-danger">{errors.code[0]}</p>}
        </div>
        <div>
          <label htmlFor={`${idp}plan`} className="text-sm font-medium text-ink">
            Plan
          </label>
          <select
            id={`${idp}plan`}
            name="plan"
            value={plan}
            onChange={(e) => setPlan(e.target.value as PartnerPlan)}
            className={cn(field, "mt-1.5")}
          >
            {PARTNER_PLANS.map((p) => (
              <option key={p} value={p}>
                {planLabel(p)} · {formatPrice(priceFor(p, "INR"), "INR")}
              </option>
            ))}
          </select>
          {errors.plan?.[0] && <p className="mt-1 text-xs text-danger">{errors.plan[0]}</p>}
        </div>
        <div>
          <label htmlFor={`${idp}amountInr`} className="text-sm font-medium text-ink">
            ₹ off, per student
          </label>
          <input
            id={`${idp}amountInr`}
            name="amountInr"
            type="number"
            min={1}
            max={maxInr}
            step={1}
            required
            defaultValue={coupon?.amountInr}
            placeholder="400"
            className={cn(field, "mt-1.5")}
          />
          {errors.amountInr?.[0] && <p className="mt-1 text-xs text-danger">{errors.amountInr[0]}</p>}
        </div>
        <div>
          <label htmlFor={`${idp}amountUsd`} className="text-sm font-medium text-ink">
            $ off <span className="text-ink-muted">(optional)</span>
          </label>
          <input
            id={`${idp}amountUsd`}
            name="amountUsd"
            type="number"
            min={1}
            max={maxUsd}
            step={1}
            defaultValue={coupon?.amountUsd ?? undefined}
            placeholder="5"
            className={cn(field, "mt-1.5")}
          />
          {errors.amountUsd?.[0] && <p className="mt-1 text-xs text-danger">{errors.amountUsd[0]}</p>}
        </div>
        <div>
          <label htmlFor={`${idp}endsAt`} className="text-sm font-medium text-ink">
            Ends <span className="text-ink-muted">(optional)</span>
          </label>
          <input
            id={`${idp}endsAt`}
            name="endsAt"
            type="date"
            defaultValue={coupon?.endsAt}
            className={cn(field, "mt-1.5")}
          />
        </div>
        <div>
          <label htmlFor={`${idp}note`} className="text-sm font-medium text-ink">
            Note <span className="text-ink-muted">(optional)</span>
          </label>
          <input
            id={`${idp}note`}
            name="note"
            defaultValue={coupon?.note}
            placeholder="Launch deal"
            className={cn(field, "mt-1.5")}
          />
          {errors.note?.[0] && <p className="mt-1 text-xs text-danger">{errors.note[0]}</p>}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover disabled:opacity-50"
        >
          {pending && <Loader2 className="size-4 animate-spin" />} {editing ? "Save" : "Create"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper-sunken"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function CreateCouponForm() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover"
      >
        <Ticket className="size-4" /> New coupon
      </button>
    );
  }

  return <CouponForm onDone={() => setOpen(false)} />;
}

/**
 * Edit, switch off and delete — the right-hand side of one coupon row. The edit
 * form opens full width beneath the row (the row is a wrapping flex line).
 */
export function CouponActions({
  coupon,
  status,
  partners,
}: {
  coupon: CouponFormValues;
  status: "active" | "inactive";
  /** How many classes hold it, for the delete warning. */
  partners: number;
}) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const next = status === "active" ? "inactive" : "active";

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) setError(result.error ?? "That didn't work. Try again.");
      setConfirmingDelete(false);
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {confirmingDelete ? (
          <>
            <span className="text-xs text-ink-muted">
              {partners > 0
                ? `Removes it from ${partners} class${partners === 1 ? "" : "es"}.`
                : "Past receipts keep the code."}
            </span>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => deleteCouponAction(coupon.id))}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-danger px-3 text-xs font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
            >
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
              Yes, delete {coupon.code}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmingDelete(false)}
              className="h-8 rounded-lg px-2 text-xs font-medium text-ink-soft hover:text-ink"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setEditing((v) => !v)}
              className={cn(outline, "text-ink hover:bg-paper-sunken")}
            >
              <Pencil className="size-3.5" /> Edit
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => setCouponStatusAction(coupon.id, next))}
              className={cn(
                outline,
                status === "active" ? "text-danger hover:bg-danger-soft" : "text-ink hover:bg-paper-sunken",
              )}
            >
              {pending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : status === "active" ? (
                <Pause className="size-3.5" />
              ) : (
                <Play className="size-3.5" />
              )}
              {status === "active" ? "Deactivate" : "Activate"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${coupon.code}`}
              className={cn(outline, "text-danger hover:bg-danger-soft")}
            >
              <Trash2 className="size-3.5" /> Delete
            </button>
          </>
        )}
      </div>

      {error && <p className="w-full text-xs text-danger">{error}</p>}

      {editing && (
        <div className="w-full">
          <CouponForm coupon={coupon} onDone={() => setEditing(false)} />
        </div>
      )}
    </>
  );
}
