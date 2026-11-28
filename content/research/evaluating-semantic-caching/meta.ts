import type { ResearchEntry } from "../schema";

const entry: ResearchEntry = {
  slug: "evaluating-semantic-caching",
  title: "Evaluating semantic caching for LLM responses",
  navTitle: "Evaluating semantic caching",
  type: "study",
  status: "in-progress",
  year: 2026,
  abstract:
    "An offline eval over 190 labelled prompts in 25 clusters, 50 of them hard negatives, with thresholds calibrated on one split and tested on a held-out one. None of the three local embedding models I tested met the zero-false-hit bar.",
  tags: ["evals", "embeddings", "caching", "SIMD", "C++20"],
  links: [{ label: "semantic-cache on GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  project: "semantic-cache",
};

export default entry;
