import type { ResearchEntry } from "./types";
import * as semanticCaching from "./evaluating-semantic-caching";
import * as agentHarness from "./self-evolving-agent-harness";

export type { ResearchEntry, ResearchMeta, ResearchStatus, ResearchType, ResearchLink } from "./types";

/**
 * The registry. To add an entry: create content/research/<slug>.tsx exporting
 * `meta` (and optionally `Body`), import it here and add it to this list.
 * Order here breaks ties when two entries share a date.
 */
const registry: ResearchEntry[] = [semanticCaching, agentHarness];

/** Newest first. Stable for equal dates. */
export const research: ResearchEntry[] = registry
  .map((entry, i) => ({ entry, i }))
  .sort((a, b) => b.entry.meta.date.localeCompare(a.entry.meta.date) || a.i - b.i)
  .map(({ entry }) => entry);

export function getResearch(slug: string): ResearchEntry | undefined {
  return research.find((e) => e.meta.slug === slug);
}
