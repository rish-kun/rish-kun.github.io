/**
 * Commit-history data for the Activity chart. Pure functions with no JSON
 * import, so the client component can run the same clean-up on the live file
 * that the build runs on the bundled copy.
 *
 * Privacy: a group that is not public is shown by its theme label only and
 * never carries a link, whatever the source file says.
 */

export const TIMELINE_URL = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

export type ActivityGroup = { label: string; commits: number; url?: string };
export type ActivityMonth = { /** YYYY-MM */ month: string; total: number; groups: ActivityGroup[] };
export type ActivityData = { generatedAt?: string; months: ActivityMonth[] };

/** Labels that are folded into a broader theme before anything is shown. */
const FOLD: { test: RegExp; into: string }[] = [
  { test: /opspilot/i, into: "Hackathons" },
  { test: /\bamux\b/i, into: "Private side projects" },
];

const isMonth = (v: unknown): v is string => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isRepoUrl = (v: unknown): v is string => typeof v === "string" && /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?$/.test(v);

/** Validates and cleans a timeline file. Returns null if it is not one. */
export function cleanTimeline(raw: unknown): ActivityData | null {
  if (!raw || typeof raw !== "object") return null;
  const file = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(file.months) || file.months.length === 0) return null;

  const months: ActivityMonth[] = [];
  for (const m of file.months as { month?: unknown; total?: unknown; groups?: unknown }[]) {
    if (!m || !isMonth(m.month) || !isCount(m.total)) return null;
    const byLabel = new Map<string, ActivityGroup>();
    for (const g of (Array.isArray(m.groups) ? m.groups : []) as Record<string, unknown>[]) {
      if (!g || typeof g.label !== "string" || !isCount(g.commits)) continue;
      const fold = FOLD.find((f) => f.test.test(g.label as string));
      const label = fold ? fold.into : g.label;
      const url = !fold && g.public === true && isRepoUrl(g.url) ? g.url : undefined;
      const seen = byLabel.get(label);
      if (seen) seen.commits += g.commits;
      else byLabel.set(label, { label, commits: g.commits, ...(url ? { url } : {}) });
    }
    months.push({
      month: m.month,
      total: m.total,
      groups: [...byLabel.values()].sort((a, b) => b.commits - a.commits),
    });
  }
  months.sort((a, b) => a.month.localeCompare(b.month));
  return { generatedAt: typeof file.generatedAt === "string" ? file.generatedAt : undefined, months };
}

/** Months from the first one with a commit, so the full view does not open on empty space. */
export function fromFirstCommit(months: ActivityMonth[]): ActivityMonth[] {
  const first = months.findIndex((m) => m.total > 0);
  return first <= 0 ? months : months.slice(first);
}

/** Commits per month for the timeline labels that belong to one project. */
export function commitsFor(months: ActivityMonth[], labels: readonly string[]): { month: string; total: number }[] {
  return months.map((m) => ({
    month: m.month,
    total: m.groups.filter((g) => labels.includes(g.label)).reduce((sum, g) => sum + g.commits, 0),
  }));
}
