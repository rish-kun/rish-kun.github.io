import { normalizeTimeline, type Timeline } from "@/lib/timeline";
import raw from "./timeline.json";

/**
 * The bundled copy of the commit record, used for the first paint and
 * whenever the live file cannot be fetched. To refresh it, overwrite
 * content/timeline.json with the current
 * https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json
 */
const parsed = normalizeTimeline(raw);
if (!parsed) throw new Error("content/timeline.json is not a valid timeline");

export const bundledTimeline: Timeline = parsed;
