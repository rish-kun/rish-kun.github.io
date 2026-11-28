import { FALLBACK } from "./timeline-fallback";

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

export type Group = { label: string; commits: number; url?: string };
export type Month = { month: string; total: number; groups: Group[] };
export type Timeline = { months: Month[] };

/** Labels folded into a broader one before anything is drawn or named. */
const FOLD: Record<string, string> = {
  "OpsPilot (Vayu AI hackathon)": "Hackathons",
};

/** Lanes that are always shown, however few commits they have: the two flagships. */
const PINNED = ["claude-tracker", "semantic-cache"];

const SHORT: Record<string, string> = {
  "BITS fest backends (Oasis & Apogee)": "BITS fest backends",
  "Native Apple apps (Swift)": "Native Apple apps",
  "Openlane: job & internship finder": "Openlane",
  "WSC finance club: web & trading infra": "Wall Street Club",
  "DVM: fest websites & portals": "DVM fest websites",
  "Early projects (school years)": "School-years projects",
  "Campus systems (ERP, complaints)": "Campus systems",
  "BITS student welfare portal": "Student welfare portal",
  "DealProof (ContextCon)": "DealProof",
};

function nextMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

function fold(groups: Group[]): Group[] {
  const map = new Map<string, Group>();
  for (const g of groups) {
    const label = FOLD[g.label] ?? g.label;
    const prev = map.get(label);
    if (prev) prev.commits += g.commits;
    else map.set(label, { label, commits: g.commits, url: label === g.label ? g.url : undefined });
  }
  return [...map.values()];
}

export function fallbackTimeline(): Timeline {
  const months: Month[] = [];
  let key: string = FALLBACK.start;
  for (const row of FALLBACK.months) {
    const groups = fold(
      row.map(([i, commits]) => {
        const [label, , url] = FALLBACK.labels[i];
        return { label, commits, url: url || undefined };
      }),
    );
    months.push({ month: key, total: groups.reduce((s, g) => s + g.commits, 0), groups });
    key = nextMonth(key);
  }
  return { months };
}

export function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as { months?: unknown };
  if (!Array.isArray(source.months)) return null;
  const months: Month[] = [];
  for (const entry of source.months) {
    if (!entry || typeof entry.month !== "string" || !/^\d{4}-\d{2}$/.test(entry.month)) continue;
    const groups = fold(
      (Array.isArray(entry.groups) ? entry.groups : [])
        .filter(
          (g: Group) =>
            g && typeof g.label === "string" && Number.isFinite(g.commits) && g.commits > 0,
        )
        .map((g: Group) => ({
          label: g.label,
          commits: Math.round(g.commits),
          url: typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        })),
    );
    months.push({
      month: entry.month,
      total: groups.reduce((s, g) => s + g.commits, 0),
      groups,
    });
  }
  if (months.length < 2) return null;
  months.sort((a, b) => a.month.localeCompare(b.month));
  return { months };
}

export type Lane = { label: string; name: string; total: number; first: number; rest?: number };

export type FieldModel = {
  months: string[];
  totals: Float32Array;
  lanes: Lane[];
  /** laneMonth[lane][month] = commits */
  laneMonth: Uint16Array[];
  count: number;
  projects: number;
  /** Point attributes, bucketed by lane: points [laneStart[l], laneStart[l + 1]) belong to lane l. */
  laneStart: Uint32Array;
  month: Uint16Array;
  u: Float32Array;
  g: Float32Array;
  v: Float32Array;
  phase: Float32Array;
  big: Uint8Array;
};

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One point per commit. Lanes are the biggest workstreams plus the pinned flagships, ordered by
 * when each one started, so the sorted view reads as a staircase through time.
 */
export function buildField(timeline: Timeline, maxLanes: number): FieldModel {
  const months = timeline.months;
  const M = months.length;
  const byLabel = new Map<string, { total: number; first: number; perMonth: Uint16Array }>();
  months.forEach((m, mi) => {
    for (const g of m.groups) {
      let e = byLabel.get(g.label);
      if (!e) byLabel.set(g.label, (e = { total: 0, first: mi, perMonth: new Uint16Array(M) }));
      e.total += g.commits;
      e.perMonth[mi] += g.commits;
    }
  });

  const ranked = [...byLabel.entries()].sort((a, b) => b[1].total - a[1].total);
  const pinned = ranked.filter(([l]) => PINNED.includes(l));
  const others = ranked.filter(([l]) => !PINNED.includes(l));
  const room = Math.max(1, maxLanes - 1 - pinned.length);
  const chosen = [...others.slice(0, room), ...pinned].sort((a, b) => a[1].first - b[1].first);
  const leftover = others.slice(room);

  const lanes: Lane[] = chosen.map(([label, e]) => ({
    label,
    name: SHORT[label] ?? label,
    total: e.total,
    first: e.first,
  }));
  const laneMonth = chosen.map(([, e]) => e.perMonth);
  if (leftover.length) {
    const perMonth = new Uint16Array(M);
    let total = 0;
    for (const [, e] of leftover) {
      total += e.total;
      for (let i = 0; i < M; i++) perMonth[i] += e.perMonth[i];
    }
    lanes.push({
      label: "__rest",
      name: `${leftover.length} smaller projects`,
      total,
      first: 0,
      rest: leftover.length,
    });
    laneMonth.push(perMonth);
  }

  const count = lanes.reduce((s, l) => s + l.total, 0);
  const model: FieldModel = {
    months: months.map((m) => m.month),
    totals: Float32Array.from(months, (m) => m.total),
    lanes,
    laneMonth,
    count,
    projects: byLabel.size,
    laneStart: new Uint32Array(lanes.length + 1),
    month: new Uint16Array(count),
    u: new Float32Array(count),
    g: new Float32Array(count),
    v: new Float32Array(count),
    phase: new Float32Array(count),
    big: new Uint8Array(count),
  };

  const rand = mulberry(6658);
  let p = 0;
  for (let l = 0; l < lanes.length; l++) {
    model.laneStart[l] = p;
    for (let mi = 0; mi < M; mi++) {
      for (let c = laneMonth[l][mi]; c > 0; c--) {
        model.month[p] = mi;
        model.u[p] = rand();
        // Box–Muller for the resting ribbon, clamped so no point strays out of frame.
        const n = Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
        model.g[p] = Math.max(-2.4, Math.min(2.4, n));
        // Triangular spread inside a lane: dense at the centre line, soft at the edges.
        model.v[p] = rand() - rand();
        model.phase[p] = rand() * Math.PI * 2;
        model.big[p] = rand() < 0.12 ? 1 : 0;
        p++;
      }
    }
  }
  model.laneStart[lanes.length] = p;
  return model;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

export const fmt = (n: number) => n.toLocaleString("en-US");
