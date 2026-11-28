/**
 * Timeline types and pure helpers. Safe to import from client components:
 * this file does not import the bundled JSON.
 */

export type TimelineGroup = {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
};
export type TimelineMonth = { month: string; total: number; groups: TimelineGroup[] };
export type Timeline = { generatedAt: string; login: string; months: TimelineMonth[] };


const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-10" → "October" */
export const monthName = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1] ?? ym;
/** "2026-10" → "O" */
export const monthInitial = (ym: string) => monthName(ym).charAt(0);

export type MonthBar = { month: string; total: number };

/** Month totals only — small enough to pass to a client component. */
export function monthTotals(t: Timeline): MonthBar[] {
  return t.months.map((m) => ({ month: m.month, total: m.total }));
}

export function lastMonths(bars: MonthBar[], n = 8): MonthBar[] {
  return bars.slice(-n);
}

export const sum = (bars: MonthBar[]) => bars.reduce((a, b) => a + b.total, 0);

export function peak(bars: MonthBar[]): MonthBar | undefined {
  return bars.reduce<MonthBar | undefined>((best, b) => (!best || b.total > best.total ? b : best), undefined);
}

/** Runtime check for data fetched in the browser. */
export function isTimeline(x: unknown): x is Timeline {
  if (!x || typeof x !== "object") return false;
  const months = (x as Timeline).months;
  return (
    Array.isArray(months) &&
    months.length > 0 &&
    months.every((m) => m && typeof m.month === "string" && typeof m.total === "number")
  );
}
