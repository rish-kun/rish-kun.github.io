/**
 * The bundled commit timeline: content/data/timeline.json, a copy of the
 * public timeline.json in the rish-kun profile repo. Import this from server
 * components only; client components take what they need as props and use
 * the helpers in ./timeline-shared.
 */
import raw from "@/content/data/timeline.json";
import type { Timeline } from "./timeline-shared";

export const bundledTimeline = raw as Timeline;

export * from "./timeline-shared";
