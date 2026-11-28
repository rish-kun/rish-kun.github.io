import { FALLBACK_GENERATED_AT, FALLBACK_MONTHS } from "./timeline-fallback";

export type Group = { label: string; commits: number };
export type Month = { key: string; total: number; groups: Group[] };
export type Timeline = { generatedAt: string; months: Month[] };

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

/** Labels the portfolio never names; folded into a neutral theme. */
const RENAME: Record<string, string> = {
  "OpsPilot (Vayu AI hackathon)": "Hackathons",
};

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(key: string, short = false) {
  const [y, m] = key.split("-");
  const name = MONTH_NAMES[Number(m) - 1] ?? key;
  return `${short ? name.slice(0, 3) : name} ${y}`;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

export const FALLBACK: Timeline = {
  generatedAt: FALLBACK_GENERATED_AT,
  months: FALLBACK_MONTHS.map(([key, total, groups]) => ({
    key,
    total,
    groups: groups.map(([label, commits]) => ({ label, commits })),
  })),
};

/** Validate the live file, merge renamed labels, and trim leading empty months. */
export function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(src.months)) return null;
  const months: Month[] = [];
  for (const e of src.months as Record<string, unknown>[]) {
    if (!e || typeof e.month !== "string" || !/^\d{4}-\d{2}$/.test(e.month)) continue;
    const merged = new Map<string, number>();
    for (const g of (Array.isArray(e.groups) ? e.groups : []) as Record<string, unknown>[]) {
      if (!g || typeof g.label !== "string") continue;
      const c = Number(g.commits);
      if (!Number.isFinite(c) || c <= 0) continue;
      const label = RENAME[g.label] ?? g.label;
      merged.set(label, (merged.get(label) ?? 0) + c);
    }
    const groups = [...merged].map(([label, commits]) => ({ label, commits }));
    groups.sort((a, b) => b.commits - a.commits);
    const total = Number.isFinite(Number(e.total))
      ? Number(e.total)
      : groups.reduce((s, g) => s + g.commits, 0);
    months.push({ key: e.month, total, groups });
  }
  months.sort((a, b) => a.key.localeCompare(b.key));
  const first = months.findIndex((m) => m.total > 0);
  if (first < 0) return null;
  return {
    generatedAt: typeof src.generatedAt === "string" ? src.generatedAt : "",
    months: months.slice(first),
  };
}

let pending: Promise<Timeline | null> | null = null;

/** One shared fetch for every component on the page. */
export function loadTimeline(): Promise<Timeline | null> {
  if (!pending) {
    pending = fetch(TIMELINE_URL, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(parseTimeline)
      .catch(() => null);
  }
  return pending;
}
