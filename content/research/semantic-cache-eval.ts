import type { ResearchMeta } from "./schema";

/**
 * Source for the body (stage 2):
 *   gh api repos/rish-kun/semantic-cache/readme -H "Accept: application/vnd.github.raw"
 * No hit rate is claimed anywhere: none of the three local embedding models met the bar.
 */
export const meta: ResearchMeta = {
  slug: "semantic-cache-eval",
  title: "Evaluating semantic caching for LLM responses",
  date: "2026",
  type: "study",
  status: "working-notes",
  abstract:
    "An offline replay eval over 190 labelled prompts in 25 clusters, with 50 hard negatives, split into calibration and held-out sets. None of the three local embedding models I tested met the zero-false-hit bar, so I don’t claim a hit rate.",
  tags: ["evals", "embeddings", "SIMD"],
  links: [{ label: "Repository", href: "https://github.com/rish-kun/semantic-cache" }],
  project: "semantic-cache",
};
