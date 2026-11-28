export type Group = {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
};

export type Month = { month: string; total: number; groups: Group[] };

export type Timeline = { generatedAt?: string; months: Month[] };

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

export const RECENT_MONTHS = 8;
export const MAX_SERIES = 8;
export const OTHER = "Other";
/** Lane / colour index used for everything without its own slot. */
export const OTHER_SLOT = 0;

/**
 * Labels that always keep the same colour slot, in legend order. A label with
 * no commits in the data is skipped and its slot goes back into the pool.
 */
const RESERVED_SERIES: [label: string, slot: number][] = [
  ["claude-tracker", 1],
  ["semantic-cache", 4],
  ["DealProof (ContextCon)", 3],
  ["OpsPilot (Vayu AI hackathon)", 2],
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const formatCount = (n: number) => n.toLocaleString("en-US");
export const commitWord = (n: number) => (n === 1 ? "commit" : "commits");

export function monthParts(key: string) {
  const [year, month] = key.split("-");
  const name = MONTH_NAMES[Number(month) - 1] ?? key;
  return { year, name, short: name.slice(0, 3), isJanuary: month === "01" };
}

export function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(source.months)) return null;

  const months: Month[] = [];
  for (const entry of source.months) {
    if (!entry || typeof entry.month !== "string" || !/^\d{4}-\d{2}$/.test(entry.month)) {
      continue;
    }
    const groups: Group[] = (Array.isArray(entry.groups) ? entry.groups : [])
      .filter(
        (g: Group) => g && typeof g.label === "string" && Number.isFinite(g.commits) && g.commits > 0
      )
      .map((g: Group) => ({
        label: g.label,
        commits: Math.round(g.commits),
        public: g.public === true,
        url: typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        description: typeof g.description === "string" ? g.description : undefined,
      }))
      .sort((a: Group, b: Group) => b.commits - a.commits);
    const total = Number.isFinite(entry.total)
      ? entry.total
      : groups.reduce((sum, g) => sum + g.commits, 0);
    months.push({ month: entry.month, total, groups });
  }

  if (months.length === 0) return null;
  months.sort((a, b) => a.month.localeCompare(b.month));
  // The history starts at the first month with a commit.
  const first = months.findIndex((m) => m.total > 0);
  return {
    generatedAt: typeof source.generatedAt === "string" ? source.generatedAt : undefined,
    months: months.slice(Math.max(first, 0)),
  };
}

/**
 * A colour belongs to a project, never to its rank in the current view.
 * Reserved labels take fixed slots; the remaining slots go to the busiest
 * groups of the default (last eight months) window. The one mapping serves
 * both ranges, so switching range never repaints anything; groups without a
 * slot fold into Other. Returned in legend order.
 */
export function assignSlots(months: Month[]): Map<string, number> {
  const present = new Set(months.flatMap((month) => month.groups.map((g) => g.label)));
  const totals = new Map<string, number>();
  for (const month of months.slice(-RECENT_MONTHS)) {
    for (const group of month.groups) {
      totals.set(group.label, (totals.get(group.label) ?? 0) + group.commits);
    }
  }
  const assigned = new Map<string, number>();
  const freeSlots = new Set(Array.from({ length: MAX_SERIES }, (_, i) => i + 1));
  for (const [label, slot] of RESERVED_SERIES) {
    if (!present.has(label)) continue;
    assigned.set(label, slot);
    freeSlots.delete(slot);
  }
  const ranked = [...totals.entries()]
    .filter(([label]) => !assigned.has(label))
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
  for (const slot of freeSlots) {
    const next = ranked.shift();
    if (!next) break;
    assigned.set(next[0], slot);
  }
  return assigned;
}

export const slotColor = (slot: number) =>
  slot === OTHER_SLOT ? "var(--series-other)" : `var(--series-${slot})`;

/** One month of the city: commits per lane (index = slot, 0 = Other). */
export type CityMonth = { key: string; lanes: number[] };

export function toCity(months: Month[], slots: Map<string, number>): CityMonth[] {
  return months.map((month) => {
    const lanes = new Array<number>(MAX_SERIES + 1).fill(0);
    for (const group of month.groups) {
      lanes[slots.get(group.label) ?? OTHER_SLOT] += group.commits;
    }
    return { key: month.month, lanes };
  });
}

export function formatUpdated(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()].slice(0, 3)} ${date.getUTCFullYear()}`;
}
