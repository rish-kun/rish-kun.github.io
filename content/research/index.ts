/**
 * The research registry. To publish an entry, add its metadata file to this
 * folder and list it here. Order does not matter; entries sort by date.
 */
import type { ResearchMeta } from "./types";
import { meta as semanticCacheEval } from "./semantic-cache-eval";
import { meta as agentHarness } from "./agent-harness";

const all: ResearchMeta[] = [semanticCacheEval, agentHarness];

/** Newest first. */
export const research: ResearchMeta[] = [...all].sort(
  (a, b) =>
    b.date.year - a.date.year ||
    (b.date.month ?? 0) - (a.date.month ?? 0) ||
    (b.date.order ?? 0) - (a.date.order ?? 0),
);

export const researchHref = (slug: string) => `/research/${slug}/`;

export function getResearch(slug: string): ResearchMeta {
  const r = research.find((x) => x.slug === slug);
  if (!r) throw new Error(`content/research: no entry with slug "${slug}"`);
  return r;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 2026" when the month is known, otherwise "2026". */
export function formatResearchDate(d: ResearchMeta["date"]): string {
  return d.month ? `${MONTHS[d.month - 1]} ${d.year}` : String(d.year);
}

export * from "./types";
