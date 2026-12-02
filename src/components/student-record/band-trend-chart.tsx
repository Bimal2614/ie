"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useRouter } from "next/navigation";

import { ChartTooltip, shortDay, useChartWidth } from "./chart-frame";

/**
 * Overall band for each completed mock, oldest first, against the student's
 * target.
 *
 * ONE SERIES, so one colour and no legend: the card's title names it. The four
 * module bands are in the readout for each sitting rather than drawn as four
 * more lines — four lines between 5 and 7 cross constantly and read as noise,
 * and the question a teacher brings here is "is the overall moving?".
 *
 * Sittings are spaced evenly, not by date. The x-axis is "the next mock", which
 * is what a trend over a handful of sittings is about; spacing by date would
 * crush three mocks taken in a week against one taken a month earlier.
 *
 * Every value is also in the Mock tests list, and in the screen-reader table
 * below, so the tooltip only ever adds convenience. Selecting a sitting opens
 * its review.
 */

export type BandPoint = {
  sessionId: string;
  title: string | null;
  /** ISO — a Date does not survive the server→client boundary intact. */
  at: string;
  overall: number;
  listening: number | null;
  reading: number | null;
  writing: number | null;
  speaking: number | null;
};

const HEIGHT = 240;
const M = { top: 20, right: 72, bottom: 28, left: 32 };
const MAX_BAND = 9;

const band = (b: number | null) => (b === null ? "—" : b.toFixed(1));

export function BandTrendChart({
  points,
  target,
  reviewBase,
}: {
  points: BandPoint[];
  target: number | null;
  /** `${reviewBase}/${sessionId}` is a sitting's review. */
  reviewBase: string;
}) {
  const router = useRouter();
  const [ref, width] = useChartWidth<HTMLDivElement>(640);
  const [active, setActive] = useState<number | null>(null);
  const lastPointer = useRef<string>("mouse");

  const n = points.length;
  if (n === 0) return null;

  const values = points.map((p) => p.overall).concat(target === null ? [] : [target]);
  // A band below the lowest point, so the line never sits on the floor; the top
  // is always 9, so a high score never looks like more than it is.
  const lo = Math.max(0, Math.floor(Math.min(...values)) - 1);
  const innerW = width - M.left - M.right;
  const innerH = HEIGHT - M.top - M.bottom;
  const x = (i: number) => (n === 1 ? M.left + innerW / 2 : M.left + (i / (n - 1)) * innerW);
  const y = (v: number) => M.top + ((MAX_BAND - v) / (MAX_BAND - lo)) * innerH;
  const ticks = Array.from({ length: MAX_BAND - lo + 1 }, (_, i) => lo + i);

  const last = points[n - 1];
  const endY = y(last.overall);
  const targetY = target === null ? null : y(target);
  // Both labels sit in the right margin; when they would overlap, the value
  // moves above its point rather than being stacked on the target's label.
  const crowded = targetY !== null && Math.abs(endY - targetY) < 14;

  const nearest = (e: PointerEvent<SVGSVGElement>) => {
    if (n === 1) return 0;
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    return Math.min(n - 1, Math.max(0, Math.round(((px - M.left) / innerW) * (n - 1))));
  };
  const open = (i: number) => router.push(`${reviewBase}/${points[i].sessionId}`);

  const shown = active === null ? null : points[active];

  return (
    <div ref={ref} className="relative">
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`Overall band across ${n} completed mock test${n === 1 ? "" : "s"}, latest ${band(last.overall)}${target === null ? "" : `, target ${band(target)}`}. Use the arrow keys to step through them and Enter to open one.`}
        tabIndex={0}
        className="block cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType;
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setActive(nearest(e));
        }}
        onPointerLeave={() => setActive(null)}
        onPointerUp={(e) => {
          const i = nearest(e);
          // A tap shows the readout first; a second tap on the same sitting
          // opens it. A mouse already saw the readout on hover.
          if (lastPointer.current !== "mouse" && active !== i) setActive(i);
          else open(i);
        }}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const step = e.key === "ArrowLeft" ? -1 : 1;
            setActive((a) => Math.min(n - 1, Math.max(0, (a ?? n - 1) + step)));
          } else if (e.key === "Enter" && active !== null) {
            open(active);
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
              x={M.left - 8}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-ink-muted text-[11px] tabular-nums"
            >
              {t}
            </text>
          </g>
        ))}

        {targetY !== null && (
          <g>
            <line
              x1={M.left}
              x2={width - M.right}
              y1={targetY}
              y2={targetY}
              className="stroke-ink-muted"
              strokeWidth={1.5}
            />
            <text
              x={width - M.right + 8}
              y={targetY}
              dy="0.32em"
              className="fill-ink-soft text-[11px]"
            >
              Target {band(target)}
            </text>
          </g>
        )}

        {active !== null && (
          <line
            x1={x(active)}
            x2={x(active)}
            y1={M.top}
            y2={M.top + innerH}
            className="stroke-line-strong"
            strokeWidth={1}
          />
        )}

        {n > 1 && (
          <path
            d={points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.overall)}`).join(" ")}
            fill="none"
            className="stroke-brand"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {points.map((p, i) => (
          <circle
            key={p.sessionId}
            cx={x(i)}
            cy={y(p.overall)}
            r={i === active ? 5 : 4}
            className="fill-brand stroke-paper-elev"
            strokeWidth={2}
          />
        ))}

        <text
          x={x(n - 1) + 8}
          y={crowded ? endY - 14 : endY}
          dy="0.32em"
          className="fill-ink text-xs font-semibold tabular-nums"
        >
          {band(last.overall)}
        </text>

        <text
          x={x(0)}
          y={HEIGHT - 8}
          textAnchor={n === 1 ? "middle" : "start"}
          className="fill-ink-muted text-[11px]"
        >
          {shortDay(points[0].at)}
        </text>
        {n > 1 && (
          <text x={x(n - 1)} y={HEIGHT - 8} textAnchor="end" className="fill-ink-muted text-[11px]">
            {shortDay(last.at)}
          </text>
        )}
      </svg>

      {shown && active !== null && (
        <ChartTooltip x={x(active)} width={width}>
          <p className="truncate text-ink-muted">
            {shown.title ?? "Mock test"} · {shortDay(shown.at)}
          </p>
          <p className="mt-1 text-base font-semibold tabular-nums text-ink">
            Band {band(shown.overall)}
          </p>
          <p className="mt-0.5 tabular-nums text-ink-soft">
            L {band(shown.listening)} · R {band(shown.reading)} · W {band(shown.writing)} · S{" "}
            {band(shown.speaking)}
          </p>
        </ChartTooltip>
      )}

      <table className="sr-only">
        <caption>Overall and module bands for each completed mock test, oldest first</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Test</th>
            <th scope="col">Overall</th>
            <th scope="col">Listening</th>
            <th scope="col">Reading</th>
            <th scope="col">Writing</th>
            <th scope="col">Speaking</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.sessionId}>
              <td>{shortDay(p.at)}</td>
              <td>{p.title ?? "Mock test"}</td>
              <td>{band(p.overall)}</td>
              <td>{band(p.listening)}</td>
              <td>{band(p.reading)}</td>
              <td>{band(p.writing)}</td>
              <td>{band(p.speaking)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
