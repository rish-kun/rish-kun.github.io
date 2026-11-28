"use client";

import { useEffect, useState } from "react";
import snapshot from "./timeline-snapshot.json";

export type Group = { label: string; commits: number; url?: string };
export type Month = { month: string; total: number; groups: Group[] };
export type Timeline = { months: Month[]; total: number };

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

/** Labels folded into a broader one before anything is drawn or named. */
const FOLD: Record<string, string> = {
  "OpsPilot (Vayu AI hackathon)": "Hackathons",
};
const HIDDEN = /amux/i;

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
  "Vitalize Health (internship)": "Vitalize (internship)",
};

export const shortLabel = (l: string) => SHORT[l] ?? l;

export function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as { months?: unknown };
  if (!Array.isArray(src.months)) return null;
  const months: Month[] = [];
  for (const e of src.months as Record<string, unknown>[]) {
    if (!e || typeof e.month !== "string" || !/^\d{4}-\d{2}$/.test(e.month)) continue;
    const map = new Map<string, Group>();
    for (const g of (Array.isArray(e.groups) ? e.groups : []) as Group[]) {
      if (!g || typeof g.label !== "string" || !Number.isFinite(g.commits) || g.commits <= 0) continue;
      if (HIDDEN.test(g.label)) continue;
      const label = FOLD[g.label] ?? g.label;
      const prev = map.get(label);
      if (prev) prev.commits += Math.round(g.commits);
      else
        map.set(label, {
          label,
          commits: Math.round(g.commits),
          url:
            label === g.label && typeof g.url === "string" && g.url.startsWith("https://")
              ? g.url
              : undefined,
        });
    }
    const groups = [...map.values()].sort((a, b) => b.commits - a.commits);
    months.push({ month: e.month, total: groups.reduce((s, g) => s + g.commits, 0), groups });
  }
  if (!months.length) return null;
  // trim leading empty months
  const first = months.findIndex((m) => m.total > 0);
  const trimmed = first > 0 ? months.slice(first) : months;
  return { months: trimmed, total: trimmed.reduce((s, m) => s + m.total, 0) };
}

export const SNAPSHOT = parseTimeline(snapshot) as Timeline;

/** Renders from the bundled snapshot at once, then swaps in the live file. */
export function useTimeline(): Timeline {
  const [data, setData] = useState<Timeline>(SNAPSHOT);
  useEffect(() => {
    let alive = true;
    const ctl = new AbortController();
    fetch(TIMELINE_URL, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const t = parseTimeline(j);
        if (alive && t) setData(t);
      })
      .catch(() => {});
    return () => {
      alive = false;
      ctl.abort();
    };
  }, []);
  return data;
}

export function commitsFor(t: Timeline, label: string): number {
  let n = 0;
  for (const m of t.months) for (const g of m.groups) if (g.label === label) n += g.commits;
  return n;
}

export function peak(t: Timeline): Month {
  return t.months.reduce((a, m) => (m.total > a.total ? m : a), t.months[0]);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(ym: string, style: "short" | "long" | "tiny" = "short"): string {
  const [y, m] = ym.split("-");
  const i = Number(m) - 1;
  if (style === "long") return `${LONG[i]} ${y}`;
  if (style === "tiny") return MONTHS[i][0];
  return `${MONTHS[i]} ’${y.slice(2)}`;
}

export const fmt = (n: number) => n.toLocaleString("en-US");
