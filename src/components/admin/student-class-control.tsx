"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Loader2, UserMinus, UserPlus } from "lucide-react";

import { assignStudentToPartner, removeStudentFromPartner } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

/**
 * Which class a student is in, and the console's way to change it: put them in
 * one, move them to another, take them out.
 *
 * Mainly for checking a class's white label as its students see it — a class's
 * subdomain signs in only its own students, so put a test account in, sign in
 * on the class's site, take it out again. See `assignStudentToPartner`.
 *
 * Moving and removing ask once first: both change what a class can see.
 */

const CONTROL =
  "h-9 rounded-lg border border-line bg-paper-elev px-2.5 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-50";

export function StudentClassControl({
  studentId,
  current,
  choices,
}: {
  studentId: string;
  /** The class they're in now; `siteUrl` is null when it has no subdomain. */
  current: { id: string; name: string; siteUrl: string | null } | null;
  /** Active classes, by name. */
  choices: { id: string; name: string }[];
}) {
  const [partnerId, setPartnerId] = useState("");
  const [confirming, setConfirming] = useState<"move" | "remove" | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const options = choices.filter((c) => c.id !== current?.id);
  const chosen = options.find((c) => c.id === partnerId);

  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      setConfirming(null);
      if (res.ok) setPartnerId("");
      else setError(res.error);
      // On success the page re-renders with the new class: the action revalidates it.
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="text-sm">
        {current ? (
          <>
            <p className="text-ink">
              In <span className="font-semibold">{current.name}</span>
            </p>
            {current.siteUrl ? (
              <a
                href={`${current.siteUrl}/login`}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
              >
                <ExternalLink className="size-3.5" />
                Sign in on {current.siteUrl.replace(/^https?:\/\//, "")}
              </a>
            ) : (
              <p className="mt-0.5 text-xs text-ink-muted">
                This class has no subdomain, so its brand (if it has one) shows for this account on the
                main site.
              </p>
            )}
          </>
        ) : (
          <p className="text-ink-soft">Not in a class.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {confirming ? (
          <>
            <span className="text-sm text-ink">
              {confirming === "move"
                ? `Move to ${chosen?.name}? ${current?.name} stops seeing this account.`
                : `Take out of ${current?.name}?`}
            </span>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                run(() =>
                  confirming === "move"
                    ? assignStudentToPartner(studentId, partnerId)
                    : removeStudentFromPartner(studentId),
                )
              }
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold disabled:opacity-50",
                confirming === "remove"
                  ? "bg-destructive text-destructive-foreground"
                  : "bg-primary text-primary-foreground hover:bg-brand-hover",
              )}
            >
              {pending && <Loader2 className="size-3.5 animate-spin" />} Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirming(null)}
              className="h-9 rounded-lg px-3 text-sm font-medium text-ink-soft hover:text-ink"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <select
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
              disabled={pending || options.length === 0}
              aria-label={current ? "Move to class" : "Add to class"}
              className={CONTROL}
            >
              <option value="">
                {options.length === 0 ? "No other active class" : current ? "Move to…" : "Add to…"}
              </option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={pending || !chosen}
              onClick={() =>
                current ? setConfirming("move") : run(() => assignStudentToPartner(studentId, partnerId))
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-hover disabled:opacity-50"
            >
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : <UserPlus className="size-3.5" />}
              {current ? "Move" : "Add"}
            </button>

            {current && (
              <>
                <span aria-hidden className="h-6 w-px bg-line" />
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setConfirming("remove")}
                  title="Take out of this class — the account and its history stay"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-sunken disabled:opacity-50"
                >
                  <UserMinus className="size-3.5" /> Remove
                </button>
              </>
            )}
          </>
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
