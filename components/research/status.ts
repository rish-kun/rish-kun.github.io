import type { ResearchStatus } from "@/content/research/schema";
import type { BadgeTone } from "@/components/ui/Tag";

/** Which dot each status gets. The same mapping Home uses. */
export const statusTone: Record<ResearchStatus, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};
