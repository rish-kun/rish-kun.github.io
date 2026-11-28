/**
 * The research registry.
 *
 * To add an entry: create ./<slug>.tsx exporting `meta`, `sections` and
 * (optionally) `sources` (types in schema.ts; copy an existing entry), then
 * import it here and add it to `entries`. The index, Home's "latest research",
 * the contents rail, previous/next and the static routes all derive from this list.
 */
import type { ResearchEntry, ResearchMeta, ResearchType } from "./schema";
import * as semanticCacheEval from "./semantic-cache-eval";
import * as selfEvolvingHarness from "./self-evolving-harness";

const entries: ResearchEntry[] = [semanticCacheEval, selfEvolvingHarness];

/** Published entries with their bodies, newest first. Equal dates keep registry order. */
export const researchEntries: ResearchEntry[] = entries
  .filter((e) => !e.meta.draft)
  .map((e, i) => ({ e, i }))
  .sort((a, b) => b.e.meta.date.localeCompare(a.e.meta.date) || a.i - b.i)
  .map(({ e }) => e);

/** Published entries (metadata only), newest first. */
export const research: ResearchMeta[] = researchEntries.map((e) => e.meta);

export function getResearch(slug: string): ResearchMeta | undefined {
  return research.find((e) => e.slug === slug);
}

export function getResearchEntry(slug: string): ResearchEntry | undefined {
  return researchEntries.find((e) => e.meta.slug === slug);
}

export function latestResearch(count = 2): ResearchMeta[] {
  return research.slice(0, count);
}

/** The entries either side of one in the list: `newer` is above it, `older` below. */
export function researchNeighbours(slug: string): { newer?: ResearchMeta; older?: ResearchMeta } {
  const i = research.findIndex((e) => e.slug === slug);
  if (i < 0) return {};
  return { newer: research[i - 1], older: research[i + 1] };
}

/** Entries grouped by year, newest year first. */
export function researchByYear(list: ResearchMeta[] = research): { year: string; entries: ResearchMeta[] }[] {
  const groups: { year: string; entries: ResearchMeta[] }[] = [];
  for (const e of list) {
    const year = e.date.slice(0, 4);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.entries.push(e);
    else groups.push({ year, entries: [e] });
  }
  return groups;
}

/** The types in use, in schema order, with counts. Drives the index filter. */
export function researchTypes(list: ResearchMeta[] = research): { type: ResearchType; count: number }[] {
  const order: ResearchType[] = ["study", "paper", "notes", "experiment"];
  return order
    .map((type) => ({ type, count: list.filter((e) => e.type === type).length }))
    .filter((t) => t.count > 0);
}

export * from "./schema";
