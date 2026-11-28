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

/* ── Added for the commit timeline on /projects/ (month breakdowns) ── */

/**
 * Groups that are shown under another label. The public timeline.json names
 * a hackathon entry that this site does not list as a project, so its
 * commits are counted with the other hackathon work.
 */
const FOLDS: { match: RegExp; into: string; description: string }[] = [
  {
    match: /opspilot/i,
    into: "Hackathons",
    description: "Weekend builds for hackathons and online assessments.",
  },
];

/** Apply FOLDS to one month's groups, merging counts and re-sorting by commits. */
export function foldGroups(groups: readonly TimelineGroup[]): TimelineGroup[] {
  const out: TimelineGroup[] = [];
  for (const g of groups) {
    const fold = FOLDS.find((f) => f.match.test(g.label));
    const label = fold ? fold.into : g.label;
    const existing = out.find((x) => x.label === label);
    if (existing) {
      existing.commits += g.commits;
      continue;
    }
    out.push(fold ? { label, commits: g.commits, public: false, description: fold.description } : { ...g });
  }
  return out.sort((a, b) => b.commits - a.commits);
}

/** Every month with FOLDS applied. Use this before showing group labels anywhere. */
export function foldMonths(months: readonly TimelineMonth[]): TimelineMonth[] {
  return months.map((m) => ({ month: m.month, total: m.total, groups: foldGroups(m.groups ?? []) }));
}

/** Drop the empty months before the first commit. */
export function fromFirstCommit(months: readonly TimelineMonth[]): TimelineMonth[] {
  const first = months.findIndex((m) => m.total > 0);
  return first < 0 ? [] : months.slice(first);
}

/** Stricter than isTimeline: every month also carries a well-formed group list. */
export function hasGroups(x: unknown): x is Timeline {
  return (
    isTimeline(x) &&
    x.months.every(
      (m) =>
        Array.isArray(m.groups) &&
        m.groups.every((g) => g && typeof g.label === "string" && typeof g.commits === "number"),
    )
  );
}

/** "2026-10" → "Oct" */
export const monthShort = (ym: string) => monthName(ym).slice(0, 3);
/** "2026-10" → "October 2026" */
export const monthLabel = (ym: string) => `${monthName(ym)} ${ym.slice(0, 4)}`;
/** "2026-11-27T23:17:35Z" → "27 November 2026" (no Date parsing, so server and browser agree) */
export function dayLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${Number(m[3])} ${monthName(`${m[1]}-${m[2]}`)} ${m[1]}` : "";
}
