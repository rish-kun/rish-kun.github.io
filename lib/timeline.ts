import data from "@/content/timeline.json";
import { shortMonth } from "./format";

/**
 * Commit history, bundled from
 * https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json
 * (refresh by overwriting content/timeline.json). Private and organisation
 * repositories appear only as theme labels in that file, never by name.
 */
export type TimelineGroup = {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
};

export type TimelineMonth = {
  /** YYYY-MM */
  month: string;
  total: number;
  groups: TimelineGroup[];
};

export type PulseMonth = { month: string; label: string; year: string; total: number };

export const timeline = data as { generatedAt: string; login: string; months: TimelineMonth[] };

/** The last `n` months, oldest first. Home shows 8. */
export function lastMonths(n = 8): PulseMonth[] {
  return timeline.months.slice(-n).map((m) => ({
    month: m.month,
    label: shortMonth(m.month),
    year: m.month.slice(0, 4),
    total: m.total,
  }));
}
