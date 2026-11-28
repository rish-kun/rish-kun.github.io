import type { ResearchEntry } from "../schema";

const entry: ResearchEntry = {
  slug: "self-evolving-agent-harness",
  title: "A self-evolving agent harness",
  type: "notes",
  status: "working-notes",
  year: 2026,
  abstract:
    "Design notes on a fixed kernel, an ordered list of plugins, a proposer that suggests one change at a time, and a gate that keeps a change only if it beats measured noise. No results claimed yet.",
  tags: ["agents", "evals", "sandboxing", "Python"],
  links: [],
  project: "agent-harness",
};

export default entry;
