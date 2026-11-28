/**
 * Commit-history helpers for the Projects pages. The same normalisation runs
 * on the bundled data (at build) and on the live file (in the browser), so
 * both obey the same privacy rules:
 *
 *  - a group that is not public never carries a link, whatever the file says;
 *  - OpsPilot is folded into "Hackathons" and is not named.
 */
import type { CommitGroup, CommitMonth } from "@/content/commits";

export const TIMELINE_URL = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

export type Timeline = { generatedAt: string; months: CommitMonth[] };

const FOLD: { test: RegExp; into: string }[] = [{ test: /opspilot/i, into: "Hackathons" }];

function normaliseGroups(groups: CommitGroup[]): CommitGroup[] {
  const out = new Map<string, CommitGroup>();
  // Unfolded groups first, so a folded one inherits the real group's description.
  const ordered = [...groups].sort(
    (a, b) => Number(FOLD.some((f) => f.test.test(a.label))) - Number(FOLD.some((f) => f.test.test(b.label))),
  );
  for (const g of ordered) {
    const fold = FOLD.find((f) => f.test.test(g.label));
    const label = fold ? fold.into : g.label;
    const isPublic = fold ? false : g.public === true;
    const existing = out.get(label);
    if (existing) {
      existing.commits += g.commits;
      continue;
    }
    out.set(label, {
      label,
      commits: g.commits,
      public: isPublic,
      ...(isPublic && g.url ? { url: g.url } : {}),
      ...(!fold && g.description ? { description: g.description } : {}),
    });
  }
  return [...out.values()].sort((a, b) => b.commits - a.commits || a.label.localeCompare(b.label));
}

export function normaliseMonths(months: CommitMonth[]): CommitMonth[] {
  return months.map((m) => ({ month: m.month, total: m.total, groups: normaliseGroups(m.groups) }));
}

/** Accepts the live file only if it has the shape the chart expects. */
export function parseTimeline(value: unknown): Timeline | null {
  if (!value || typeof value !== "object") return null;
  const v = value as { generatedAt?: unknown; months?: unknown };
  if (typeof v.generatedAt !== "string" || !Array.isArray(v.months) || v.months.length === 0) return null;
  const months: CommitMonth[] = [];
  for (const m of v.months as Record<string, unknown>[]) {
    if (!m || typeof m.month !== "string" || !/^\d{4}-\d{2}$/.test(m.month)) return null;
    if (typeof m.total !== "number" || !Array.isArray(m.groups)) return null;
    const groups: CommitGroup[] = [];
    for (const g of m.groups as Record<string, unknown>[]) {
      if (!g || typeof g.label !== "string" || typeof g.commits !== "number") return null;
      groups.push({
        label: g.label,
        commits: g.commits,
        public: g.public === true,
        ...(typeof g.url === "string" && /^https:\/\/github\.com\//.test(g.url) ? { url: g.url } : {}),
        ...(typeof g.description === "string" ? { description: g.description } : {}),
      });
    }
    months.push({ month: m.month, total: m.total, groups });
  }
  return { generatedAt: v.generatedAt, months: normaliseMonths(months) };
}

const LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT = LONG.map((m) => m.slice(0, 3));

/** "2026-10" → "October 2026" */
export function longMonth(month: string): string {
  return `${LONG[Number(month.slice(5, 7)) - 1] ?? ""} ${month.slice(0, 4)}`;
}
/** "2026-10" → "Oct 2026" */
export function shortMonthYear(month: string): string {
  return `${SHORT[Number(month.slice(5, 7)) - 1] ?? ""} ${month.slice(0, 4)}`;
}
/** "2026-10" → "Oct" */
export function shortMonth(month: string): string {
  return SHORT[Number(month.slice(5, 7)) - 1] ?? month;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Commits in public groups for a month. */
export function publicCommits(m: CommitMonth): number {
  return m.groups.reduce((n, g) => n + (g.public ? g.commits : 0), 0);
}

/** A round axis maximum at or above `max`, and the step between its gridlines. */
export function niceScale(max: number): { top: number; step: number } {
  if (max <= 0) return { top: 10, step: 5 };
  for (let pow = 10 ** Math.floor(Math.log10(max) - 1); ; pow *= 10) {
    for (const unit of [1, 2, 2.5, 5]) {
      const step = unit * pow;
      if (Number.isInteger(step) && Math.ceil(max / step) <= 4) return { top: Math.ceil(max / step) * step, step };
    }
  }
}

export type ProjectActivity = { months: { month: string; commits: number }[]; total: number; first: string; last: string };

/** A project's own commits by month, from the labels that belong to it. */
export function projectActivity(months: CommitMonth[], labels: string[] | undefined): ProjectActivity | null {
  if (!labels || labels.length === 0) return null;
  const series = months.map((m) => ({
    month: m.month,
    commits: m.groups.reduce((n, g) => n + (labels.includes(g.label) ? g.commits : 0), 0),
  }));
  const firstIdx = series.findIndex((s) => s.commits > 0);
  if (firstIdx < 0) return null;
  let lastIdx = firstIdx;
  series.forEach((s, i) => {
    if (s.commits > 0) lastIdx = i;
  });
  const active = series.slice(firstIdx, lastIdx + 1);
  return {
    months: active,
    total: active.reduce((n, s) => n + s.commits, 0),
    first: active[0].month,
    last: active[active.length - 1].month,
  };
}
