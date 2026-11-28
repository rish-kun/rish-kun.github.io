"use client";

import { useEffect, useState } from "react";
import fallbackRaw from "./timeline-fallback.json";

export type Group = { label: string; commits: number };
export type Month = { month: string; total: number; groups: Group[] };
export type Timeline = { generatedAt?: string; months: Month[] };

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(src.months)) return null;
  const months: Month[] = [];
  for (const e of src.months as Record<string, unknown>[]) {
    if (!e || typeof e.month !== "string" || !/^\d{4}-\d{2}$/.test(e.month)) continue;
    const groups: Group[] = (Array.isArray(e.groups) ? e.groups : [])
      .filter(
        (g: Record<string, unknown>) =>
          g && typeof g.label === "string" && Number.isFinite(g.commits) && (g.commits as number) > 0,
      )
      .map((g: Record<string, unknown>) => ({ label: g.label as string, commits: g.commits as number }))
      .sort((a: Group, b: Group) => b.commits - a.commits);
    const total = Number.isFinite(e.total)
      ? (e.total as number)
      : groups.reduce((s, g) => s + g.commits, 0);
    months.push({ month: e.month, total, groups });
  }
  if (!months.length) return null;
  months.sort((a, b) => a.month.localeCompare(b.month));
  while (months.length > 1 && months[0].total === 0) months.shift();
  return {
    generatedAt: typeof src.generatedAt === "string" ? src.generatedAt : undefined,
    months,
  };
}

export const FALLBACK = parseTimeline(fallbackRaw) as Timeline;

let live: Promise<Timeline | null> | null = null;
function loadLive() {
  if (!live) {
    live = fetch(TIMELINE_URL, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const t = parseTimeline(raw);
        return t && t.months.length >= FALLBACK.months.length - 1 ? t : null;
      })
      .catch(() => null);
  }
  return live;
}

/** Starts from the bundled snapshot (no layout shift), then swaps to live data once. */
export function useTimeline(): Timeline {
  const [data, setData] = useState<Timeline>(FALLBACK);
  useEffect(() => {
    let alive = true;
    loadLive().then((t) => {
      if (alive && t) setData(t);
    });
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

export function monthName(key: string, short = false) {
  const [y, m] = key.split("-");
  const n = MONTHS[Number(m) - 1] ?? key;
  return `${short ? n.slice(0, 3) : n} ${y}`;
}
