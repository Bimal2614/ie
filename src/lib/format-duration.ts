/**
 * "45s", "12m", "3h 20m" — a length of time spent, for display.
 *
 * Coarse on purpose: these are totals of recorded focus time, which is already
 * an estimate (the clock pauses when the tab is hidden), so seconds stop being
 * shown once there are minutes and minutes once there are hours to the tens.
 * Null, zero and garbage all read as null, for the caller to render as a dash.
 */
export function formatDuration(seconds: number | null | undefined): string | null {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return null;
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest === 0 || h >= 10 ? `${h}h` : `${h}h ${rest}m`;
}
