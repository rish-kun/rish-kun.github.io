import type { ResearchEntry } from "./types";

/** Source: the semantic-cache README (eval harness, embedding-model evidence, vector search performance). */
const entry: ResearchEntry = {
  slug: "evaluating-semantic-caching",
  number: 1,
  title: "Evaluating semantic caching for LLM responses",
  date: { year: 2026 },
  type: "study",
  status: "working-notes",
  abstract:
    "An offline replay eval of 190 labelled prompts across 25 clusters, 50 of them hard negatives, with thresholds calibrated on one split and tested on a held-out one. None of the three local embedding models I tested met the zero-false-hit bar.",
  tags: ["evals", "embeddings", "SIMD"],
  project: "semantic-cache",
  links: [{ label: "semantic-cache on GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  sources: [{ label: "semantic-cache README", href: "https://github.com/rish-kun/semantic-cache#readme" }],
  body: [], // Stage 2 (research) writes the body.
};

export default entry;
