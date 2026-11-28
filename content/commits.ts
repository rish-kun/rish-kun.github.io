/**
 * Commit history, read from the bundled copy of
 * https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json
 * (content/data/timeline.json). Private and organisation repositories appear
 * only as theme labels in that file, never by name.
 */
import timeline from "./data/timeline.json";

export type CommitGroup = { label: string; commits: number; public: boolean; url?: string; description?: string };
export type CommitMonth = { month: string; total: number; groups: CommitGroup[] };

export const commitMonths = timeline.months as CommitMonth[];
export const commitsGeneratedAt = timeline.generatedAt;
export const commitsTotal = commitMonths.reduce((n, m) => n + m.total, 0);

/** The last `count` months, oldest first. The default matches the profile chart's rolling window. */
export function recentCommitMonths(count = 8): CommitMonth[] {
  return commitMonths.slice(-count);
}

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10" → "Oct" */
export function shortMonth(month: string): string {
  return SHORT[Number(month.slice(5, 7)) - 1] ?? month;
}
