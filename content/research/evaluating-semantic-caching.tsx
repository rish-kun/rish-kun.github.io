import type { ResearchMeta } from "./types";

/**
 * Source: the semantic-cache README (“The eval harness”, “Embedding-model
 * evidence”, “Vector search performance”). No number here goes beyond it.
 */
export const meta: ResearchMeta = {
  slug: "evaluating-semantic-caching",
  title: "Evaluating semantic caching for LLM responses",
  date: "2026",
  type: "Study",
  status: "Working notes",
  summary:
    "190 labelled prompts, 50 hard negatives and three local embedding models. None met the zero-false-hit bar.",
  abstract:
    "A semantic cache answers a new prompt with a stored response when the two prompts are close enough in embedding space. I built an offline replay harness of 190 labelled prompts across 25 clusters, 50 of them hard negatives, to find out whether “close enough” can be made safe. With thresholds calibrated on one split and tested on a held-out one, none of the three local embedding models I tried met the zero-false-hit bar, so I don’t claim a hit rate.",
  tags: ["Evals", "Embeddings", "Caching", "SIMD"],
  evidence: { value: "0 of 3", caption: "models cleared the bar" },
  hasResults: true,
  project: "semantic-cache",
  links: [{ label: "Source and fixtures", href: "https://github.com/rish-kun/semantic-cache" }],
};

// Stage 2 (research): export `Body` from this file. See CONTENT.md.
