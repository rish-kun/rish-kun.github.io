/**
 * The body registry: slug → body. An entry without a body still gets a page
 * (header and abstract), so metadata can be published first.
 */
import type { ResearchBody } from "./types";
import { body as semanticCacheEval } from "./semantic-cache-eval.body";
import { body as agentHarness } from "./agent-harness.body";

const bodies: Record<string, ResearchBody> = {
  "semantic-cache-eval": semanticCacheEval,
  "agent-harness": agentHarness,
};

export function getResearchBody(slug: string): ResearchBody | undefined {
  return bodies[slug];
}
