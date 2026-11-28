import type { ResearchEntry } from "./types";

/** Source: the harness entry in docs/copy/portfolio-copy.md. Design notes only; no results are claimed. */
const entry: ResearchEntry = {
  slug: "self-evolving-agent-harness",
  number: 2,
  title: "A self-evolving agent harness",
  date: { year: 2026 },
  type: "notes",
  status: "in-progress",
  abstract:
    "Design notes on a fixed agent loop, an ordered list of small plugins, a proposer that suggests one change at a time, and a gate that keeps a change only if it beats measured noise. No results claimed.",
  tags: ["agents", "evals", "sandboxing"],
  project: "agent-harness",
  links: [],
  sources: [],
  body: [], // Stage 2 (research) writes the body.
};

export default entry;
