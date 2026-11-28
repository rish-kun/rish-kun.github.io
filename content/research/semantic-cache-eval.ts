import type { ResearchMeta } from "./types";

export const meta: ResearchMeta = {
  slug: "semantic-cache-eval",
  title: "Evaluating semantic caching for LLM responses",
  kicker: "A study, with a negative result",
  date: { year: 2026, order: 2 },
  type: "study",
  status: "working-notes",
  abstract:
    "An offline replay eval for my semantic cache: 190 labelled prompts across 25 clusters, 50 of them hard negatives, with thresholds calibrated on 15 clusters and tested on the 10 held out. None of the three local embedding models I tried met the zero-false-hit bar.",
  tags: ["Evals", "Embeddings", "Caching", "SIMD"],
  links: [{ label: "rish-kun/semantic-cache", href: "https://github.com/rish-kun/semantic-cache" }],
  project: "semantic-cache",
};
