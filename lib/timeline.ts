/**
 * The commit record: monthly default-branch commits by repository or theme.
 * The same normaliser runs on the bundled copy (content/timeline.json) and on
 * the live file, so both follow the same privacy rules.
 */

export type TimelineGroup = {
  label: string;
  commits: number;
  public: boolean;
  /** Only ever set for public groups. */
  url?: string;
  description?: string;
};

export type TimelineMonth = {
  /** "YYYY-MM" */
  month: string;
  total: number;
  /** Largest first. */
  groups: TimelineGroup[];
};

export type Timeline = {
  /** ISO timestamp of the export. */
  generatedAt: string;
  months: TimelineMonth[];
};

export const TIMELINE_URL = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

/** How many months the record shows by default. */
export const RECENT_MONTHS = 8;

/**
 * Labels that are folded into a broader theme instead of being shown by name.
 * The folded group is always treated as private (no link).
 */
const FOLD: { match: RegExp; into: string; description: string }[] = [
  {
    match: /opspilot/i,
    into: "Hackathons",
    description: "Weekend builds for hackathons and online assessments.",
  },
  { match: /amux/i, into: "Private side projects", description: "" },
];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates and tidies raw timeline JSON. Returns null if it is not usable. */
export function normalizeTimeline(raw: unknown): Timeline | null {
  if (!isRecord(raw) || !Array.isArray(raw.months)) return null;
  const months: TimelineMonth[] = [];

  for (const m of raw.months) {
    if (!isRecord(m) || typeof m.month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(m.month)) return null;
    const merged = new Map<string, TimelineGroup>();

    for (const g of Array.isArray(m.groups) ? m.groups : []) {
      if (!isRecord(g)) continue;
      const commits = typeof g.commits === "number" && Number.isFinite(g.commits) ? Math.max(0, Math.round(g.commits)) : 0;
      let label = clean(g.label, 80);
      if (!label || commits === 0) continue;

      let isPublic = g.public === true;
      let description = clean(g.description, 200);
      let url = isPublic && typeof g.url === "string" && /^https:\/\/github\.com\//.test(g.url) ? g.url : undefined;

      const fold = FOLD.find((f) => f.match.test(label));
      if (fold) {
        label = fold.into;
        description = fold.description;
        isPublic = false;
        url = undefined;
      }

      const seen = merged.get(label);
      if (seen) {
        seen.commits += commits;
        if (!isPublic) {
          seen.public = false;
          seen.url = undefined;
        }
        if (!seen.description && description) seen.description = description;
      } else {
        merged.set(label, {
          label,
          commits,
          public: isPublic,
          ...(url ? { url } : {}),
          ...(description ? { description } : {}),
        });
      }
    }

    const groups = [...merged.values()].sort((a, b) => b.commits - a.commits || a.label.localeCompare(b.label));
    months.push({ month: m.month, total: groups.reduce((n, g) => n + g.commits, 0), groups });
  }

  months.sort((a, b) => a.month.localeCompare(b.month));
  const first = months.findIndex((m) => m.total > 0);
  if (first === -1) return null;

  return {
    generatedAt: typeof raw.generatedAt === "string" ? raw.generatedAt : "",
    months: months.slice(first),
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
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

const parts = (month: string) => ({ year: month.slice(0, 4), index: Number(month.slice(5, 7)) - 1 });

/** "2026-11" → "Nov" */
export const monthShort = (month: string) => MONTHS[parts(month).index];
/** "2026-11" → "Nov 2026" */
export const monthLabel = (month: string) => `${MONTHS[parts(month).index]} ${parts(month).year}`;
/** "2026-11" → "November 2026" */
export const monthLong = (month: string) => `${MONTHS_LONG[parts(month).index]} ${parts(month).year}`;

/** "Apr – Nov 2026", "Jun 2020 – Nov 2026", or "Oct 2026" when both ends match. */
export function monthRange(from: string, to: string) {
  if (from === to) return monthLabel(to);
  return parts(from).year === parts(to).year
    ? `${monthShort(from)} – ${monthLabel(to)}`
    : `${monthLabel(from)} – ${monthLabel(to)}`;
}

/** "2026-11-27T23:17:35Z" → "27 Nov 2026". Uses the UTC date so server and browser agree. */
export function exportDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return "";
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

export const formatCount = (n: number) => n.toLocaleString("en-US");

export type Activity = {
  commits: number;
  /** First and last month with commits. */
  from: string;
  to: string;
  /** Every month from `from` to `to`, including quiet ones. */
  months: { month: string; commits: number }[];
};

/** Commits for a set of timeline labels, for the strip on a project page. */
export function activityFor(timeline: Timeline, labels: string[]): Activity | null {
  const wanted = new Set(labels);
  const series = timeline.months.map((m) => ({
    month: m.month,
    commits: m.groups.reduce((n, g) => (wanted.has(g.label) ? n + g.commits : n), 0),
  }));
  const first = series.findIndex((m) => m.commits > 0);
  if (first === -1) return null;
  let last = first;
  series.forEach((m, i) => {
    if (m.commits > 0) last = i;
  });
  const months = series.slice(first, last + 1);
  return {
    commits: months.reduce((n, m) => n + m.commits, 0),
    from: months[0].month,
    to: months[months.length - 1].month,
    months,
  };
}
