import { shortMonth } from "@/lib/format";
import { timeline, type PulseMonth } from "@/lib/timeline";
import { cleanTimeline, commitsFor, type ActivityData } from "./activity-data";

/** Server side only: this imports the bundled timeline.json. */

/** The bundled timeline, cleaned for the Activity chart (themes folded, private links dropped). */
export const bundledActivity: ActivityData = cleanTimeline(timeline) ?? { months: [] };

const MIN_MONTHS = 8;

/**
 * One project's commits per month for <Pulse>: the last eight months of the
 * timeline, reaching further back if the project started earlier.
 * Null when the timeline has no commits under those labels.
 */
export function projectPulse(labels: readonly string[] | undefined): PulseMonth[] | null {
  if (!labels?.length) return null;
  const months = commitsFor(bundledActivity.months, labels);
  const first = months.findIndex((m) => m.total > 0);
  if (first === -1) return null;
  const start = Math.max(0, Math.min(first, months.length - MIN_MONTHS));
  return months.slice(start).map((m) => ({
    month: m.month,
    label: shortMonth(m.month),
    year: m.month.slice(0, 4),
    total: m.total,
  }));
}
