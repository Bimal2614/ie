"use client";

import { useState, type PointerEvent } from "react";

import type { PracticeDay } from "@/lib/student-progress";
import { ChartTooltip, shortDay, useChartWidth } from "./chart-frame";

/**
 * Practice attempts per day over the last month — a column per day, idle days
 * left empty.
 *
 * The shape is the finding: a student who practised daily and stopped ten days
 * ago looks nothing like one who crams on weekends, though both have the same
 * total. One series, so no legend; days are UTC, and the card says so.
 */

const HEIGHT = 180;
const M = { top: 12, right: 8, bottom: 26, left: 28 };
/** Bars are capped and never fill their slot; the leftover is the gap between them. */
const MAX_BAR = 24;
const GAP = 2;

const dayLong = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/** A column with a 4px rounded top and a square foot on the baseline. */
function columnPath(x: number, w: number, base: number, h: number): string {
  const r = Math.min(4, h, w / 2);
  const top = base - h;
  return `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${base}Z`;
}

export function ActivityChart({ days }: { days: PracticeDay[] }) {
  const [ref, width] = useChartWidth<HTMLDivElement>(480);
  const [active, setActive] = useState<number | null>(null);

  const n = days.length;
  if (n === 0) return null;

  const max = Math.max(...days.map((d) => d.attempts));
  // Clean ticks: 0 / half / top, on whole attempts.
  const step = max <= 4 ? 1 : Math.ceil(max / 4);
  const top = step * 4;
  const ticks = [0, step * 2, top];

  const innerW = width - M.left - M.right;
  const innerH = HEIGHT - M.top - M.bottom;
  const base = M.top + innerH;
  const slot = innerW / n;
  const barW = Math.max(2, Math.min(MAX_BAR, slot - GAP));
  const slotX = (i: number) => M.left + i * slot;
  const barX = (i: number) => slotX(i) + (slot - barW) / 2;
  const y = (v: number) => base - (v / top) * innerH;

  const at = (e: PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    return Math.min(n - 1, Math.max(0, Math.floor((px - M.left) / slot)));
  };

  const total = days.reduce((t, d) => t + d.attempts, 0);
  const shown = active === null ? null : days[active];
  const mid = Math.floor((n - 1) / 2);

  return (
    <div ref={ref} className="relative">
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`${total} practice attempts over the last ${n} days. Use the arrow keys to step through the days.`}
        tabIndex={0}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        onPointerMove={(e) => setActive(at(e))}
        onPointerDown={(e) => setActive(at(e))}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const delta = e.key === "ArrowLeft" ? -1 : 1;
            setActive((a) => Math.min(n - 1, Math.max(0, (a ?? n - 1) + delta)));
          } else if (e.key === "Escape") {
            setActive(null);
          }
        }}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={M.left}
              x2={width - M.right}
              y1={y(t)}
              y2={y(t)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text
              x={M.left - 6}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-ink-muted text-[11px] tabular-nums"
            >
              {t}
            </text>
          </g>
        ))}

        {/* The hovered day, idle or not, gets a wash — so an empty day still
            visibly responds and its zero is readable. */}
        {active !== null && (
          <rect
            x={slotX(active)}
            y={M.top}
            width={slot}
            height={innerH}
            className="fill-paper-sunken"
          />
        )}

        {days.map((d, i) =>
          d.attempts > 0 ? (
            <path
              key={d.date}
              d={columnPath(barX(i), barW, base, base - y(d.attempts))}
              className={i === active ? "fill-brand opacity-80" : "fill-brand"}
            />
          ) : null,
        )}

        <text x={slotX(0)} y={HEIGHT - 8} className="fill-ink-muted text-[11px]">
          {shortDay(days[0].date)}
        </text>
        {width >= 400 && (
          <text
            x={slotX(mid) + slot / 2}
            y={HEIGHT - 8}
            textAnchor="middle"
            className="fill-ink-muted text-[11px]"
          >
            {shortDay(days[mid].date)}
          </text>
        )}
        <text
          x={slotX(n - 1) + slot}
          y={HEIGHT - 8}
          textAnchor="end"
          className="fill-ink-muted text-[11px]"
        >
          {shortDay(days[n - 1].date)}
        </text>
      </svg>

      {shown && active !== null && (
        <ChartTooltip x={slotX(active) + slot / 2} width={width}>
          <p className="text-base font-semibold tabular-nums text-ink">
            {shown.attempts} attempt{shown.attempts === 1 ? "" : "s"}
          </p>
          <p className="text-ink-muted">{dayLong(shown.date)}</p>
        </ChartTooltip>
      )}

      <table className="sr-only">
        <caption>Practice attempts per day, UTC, oldest first</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Attempts</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <td>{dayLong(d.date)}</td>
              <td>{d.attempts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
