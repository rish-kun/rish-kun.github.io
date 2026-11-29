/**
 * The research registry. To add an entry: create
 * content/research/<slug>/meta.ts, then import it here and add it to
 * `all`. Order in the array is the tie-break when years match (newest
 * first). See CONTENT.md.
 */
import type { ResearchEntry } from "./schema";
import evaluatingSemanticCaching from "./evaluating-semantic-caching/meta";
import selfEvolvingAgentHarness from "./self-evolving-agent-harness/meta";

const all: ResearchEntry[] = [evaluatingSemanticCaching, selfEvolvingAgentHarness];

const sortKey = (e: ResearchEntry) => e.date ?? `${e.year}-00-00`;

export const research: ResearchEntry[] = all
  .map((entry, i) => ({ entry, i }))
  .sort((a, b) => sortKey(b.entry).localeCompare(sortKey(a.entry)) || a.i - b.i)
  .map(({ entry }) => entry);

export const getResearch = (slug: string) => research.find((e) => e.slug === slug);
export const researchHref = (slug: string) => `/research/${slug}/`;

export * from "./schema";
