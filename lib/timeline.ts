import { cache } from "react";
import bundled from "@/content/timeline.json";

export interface TimelineGroup {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
}

export interface TimelineMonth {
  /** "YYYY-MM" */
  month: string;
  total: number;
  groups: TimelineGroup[];
}

export interface Timeline {
  generatedAt: string;
  login: string;
  months: TimelineMonth[];
}

const SOURCE = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";

/** Themes that are not shown on the site (see the content brief). */
const HIDDEN = [/opspilot/i, /amux/i];

function isTimeline(x: unknown): x is Timeline {
  const t = x as Timeline;
  return !!t && Array.isArray(t.months) && t.months.length > 0 && typeof t.months[0].month === "string";
}

/**
 * Commit data, fetched once at build time from the profile repo, with the
 * bundled copy (content/timeline.json) as the fallback. The site is a
 * static export, so this never runs in the browser.
 */
export const getTimeline = cache(async (): Promise<Timeline> => {
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(5000), cache: "force-cache" });
    if (res.ok) {
      const json: unknown = await res.json();
      if (isTimeline(json)) return json;
    }
  } catch {
    // Offline or slow: the bundled copy is fine.
  }
  return bundled as Timeline;
});

export const visibleGroups = (m: TimelineMonth) => m.groups.filter((g) => !HIDDEN.some((re) => re.test(g.label)));

export const lastMonths = (t: Timeline, n = 8) => t.months.slice(-n);

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthLabel(ym: string, withYear = false): string {
  const [y, m] = ym.split("-").map(Number);
  return withYear ? `${SHORT[m - 1]} ${y}` : SHORT[m - 1];
}

/** The day the commit snapshot was generated, e.g. "27 Nov 2026" (UTC). */
export function snapshotDate(t: Timeline): string {
  const d = new Date(t.generatedAt);
  if (Number.isNaN(d.getTime())) return "an unknown date";
  return `${d.getUTCDate()} ${SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const formatCount = (n: number) => n.toLocaleString("en-US");
