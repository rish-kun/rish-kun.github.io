"use client";

import { useEffect, useState } from "react";
import snapshot from "./timeline-snapshot.json";

export type TimelineGroup = {
  label: string;
  commits: number;
  public: boolean;
  description?: string;
  url?: string;
};
export type TimelineMonth = { month: string; total: number; groups: TimelineGroup[] };
export type Timeline = { generatedAt: string; login: string; months: TimelineMonth[] };

export const TIMELINE_URL =
  "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

// Labels that must never be shown on the site.
const HIDDEN = /opspilot|amux/i;

function clean(t: Timeline): Timeline {
  return {
    ...t,
    months: t.months.map((m) => ({
      ...m,
      groups: m.groups.filter((g) => !HIDDEN.test(g.label)),
    })),
  };
}

const SNAPSHOT = clean(snapshot as Timeline);

/** Renders from the bundled snapshot at once, then swaps in the live file. */
export function useTimeline(): Timeline {
  const [data, setData] = useState<Timeline>(SNAPSHOT);
  useEffect(() => {
    let alive = true;
    fetch(TIMELINE_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: Timeline | null) => {
        if (alive && j && Array.isArray(j.months) && j.months.length) setData(clean(j));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

export type Series = { month: string; commits: number }[];

/** Monthly commits for one label, from its first active month to its last. */
export function seriesFor(t: Timeline, label: string): Series {
  const all = t.months.map((m) => ({
    month: m.month,
    commits: m.groups.find((g) => g.label === label)?.commits ?? 0,
  }));
  return trim(all);
}

export function seriesAll(t: Timeline): Series {
  return trim(t.months.map((m) => ({ month: m.month, commits: m.total })));
}

function trim(all: Series): Series {
  const first = all.findIndex((m) => m.commits > 0);
  if (first < 0) return [];
  let last = all.length - 1;
  while (last > first && all[last].commits === 0) last--;
  return all.slice(first, last + 1);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthLabel(ym: string, long = false): string {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${long ? y : "’" + y.slice(2)}`;
}

export function total(s: Series): number {
  return s.reduce((a, m) => a + m.commits, 0);
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
