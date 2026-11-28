/**
 * The research registry. To add an entry: create ./<slug>.ts exporting `meta`
 * (see schema.ts), then add it to `all` below. Lists sort themselves by date.
 */
import type { ResearchMeta } from "./schema";
import { meta as semanticCacheEval } from "./semantic-cache-eval";
import { meta as selfEvolvingHarness } from "./self-evolving-harness";

const all: ResearchMeta[] = [semanticCacheEval, selfEvolvingHarness];

/** Published entries, newest first. Entries with equal dates keep registry order. */
export const research: ResearchMeta[] = all
  .filter((e) => !e.draft)
  .map((e, i) => ({ e, i }))
  .sort((a, b) => b.e.date.localeCompare(a.e.date) || a.i - b.i)
  .map(({ e }) => e);

export function getResearch(slug: string): ResearchMeta | undefined {
  return research.find((e) => e.slug === slug);
}

export function latestResearch(count = 2): ResearchMeta[] {
  return research.slice(0, count);
}

export * from "./schema";
