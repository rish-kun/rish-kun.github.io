import type { ResearchMeta } from "./types";

export const meta: ResearchMeta = {
  slug: "agent-harness",
  title: "A self-evolving agent harness",
  kicker: "Design notes",
  date: { year: 2026, order: 1 },
  type: "notes",
  status: "in-progress",
  abstract:
    "Design notes on a fixed agent kernel, an ordered list of small plugins, a proposer that suggests one change at a time, and a gate that keeps a change only if it beats measured noise. No results claimed.",
  tags: ["Agents", "Evals", "Sandboxing"],
  links: [],
  project: "agent-harness",
};
