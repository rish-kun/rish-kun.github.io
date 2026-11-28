import type { ResearchMeta } from "./types";

/**
 * Source: the harness entry in docs/copy/portfolio-copy.md. Design notes only:
 * the repository is private and no numbers or results are quoted.
 */
export const meta: ResearchMeta = {
  slug: "self-evolving-agent-harness",
  title: "A self-evolving agent harness",
  date: "2026",
  type: "Notes",
  status: "In progress",
  summary:
    "Design notes on a fixed kernel, small plugins, a proposer and a noise gate. No results claimed.",
  abstract:
    "Design notes for a domain-agnostic harness that improves an agent by search. A fixed loop (the kernel) runs an ordered list of small plugins; a proposer model reads prior runs and suggests one change at a time; a gate keeps the change only if it beats measured noise on paired tasks. These notes cover the design and the trust boundaries. I don’t claim results yet.",
  tags: ["Agents", "Evals", "Sandboxing"],
  evidence: { value: "—", caption: "no results claimed yet" },
  hasResults: false,
  project: "self-evolving-agent-harness",
  links: [],
};

// Stage 2 (research): export `Body` from this file. See CONTENT.md.
