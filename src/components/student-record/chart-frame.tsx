"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * What the record's two charts share: drawing at the width they are given, and
 * one tooltip style.
 *
 * Drawn at the container's real width rather than scaled from a viewBox. A
 * scaled SVG shrinks its text with it, so on a phone the axis labels became
 * 7px; measuring keeps type at its real size and lets the plot reflow instead.
 * The first render — the server's, and the client's first — uses `fallback`, so
 * the two agree and there is nothing to mismatch on hydration.
 */
export function useChartWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      // A floor, so a chart in a collapsed container still has a plot to draw.
      setWidth(Math.max(240, Math.round(entry.contentRect.width)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

/**
 * The hover/focus readout. Positioned by the chart at the mark's x, kept inside
 * the plot so it never hangs off the card edge.
 */
export function ChartTooltip({
  x,
  width,
  children,
}: {
  /** The mark's x within the chart, in px. */
  x: number;
  /** The chart's width, to keep the box inside it. */
  width: number;
  children: ReactNode;
}) {
  const BOX = 176;
  const left = Math.min(Math.max(x - BOX / 2, 0), Math.max(width - BOX, 0));
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-paper-elev px-3 py-2 text-xs shadow-lg"
      style={{ left, width: BOX }}
    >
      {children}
    </div>
  );
}

/** A day as an axis label: "3 Nov". UTC, so the server and browser agree. */
export function shortDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
