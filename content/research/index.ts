import type { ResearchEntry } from "./types";
import evaluatingSemanticCaching from "./evaluating-semantic-caching";
import selfEvolvingAgentHarness from "./self-evolving-agent-harness";

export * from "./types";

/**
 * Register every entry here. To add one: create content/research/<slug>.ts
 * that default-exports a ResearchEntry, import it, and add it to this array.
 */
const entries: ResearchEntry[] = [evaluatingSemanticCaching, selfEvolvingAgentHarness];

/** Series order: No. 01 first. */
export const research = [...entries].sort((a, b) => a.number - b.number);
/** Newest entries, for Home. */
export const latestResearch = (n = 2) => [...entries].sort((a, b) => b.number - a.number).slice(0, n);
export const getResearch = (slug: string) => entries.find((e) => e.slug === slug);

export const researchNo = (n: number) => `No. ${String(n).padStart(2, "0")}`;
export const researchDate = (d: ResearchEntry["date"]) =>
  d.month
    ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.month - 1]} ${d.year}`
    : String(d.year);

export const researchIntro =
  "Studies, notes and experiments from the systems I build, added as I finish them.";
export const researchEmpty = "Nothing published yet. Notes on systems and evals will appear here.";
