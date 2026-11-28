import type { ResearchMeta } from "./schema";

/**
 * Design notes only. The repository is private and no results are claimed.
 * Source for the body (stage 2): the harness entry in docs/copy/portfolio-copy.md.
 */
export const meta: ResearchMeta = {
  slug: "self-evolving-harness",
  title: "A self-evolving agent harness",
  date: "2026",
  type: "notes",
  status: "in-progress",
  abstract:
    "Design notes on a fixed agent loop, an ordered list of small plugins, and a proposer that suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks.",
  tags: ["agents", "evals", "sandboxing"],
  links: [],
  project: "self-evolving-harness",
};
