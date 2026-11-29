import type { ResearchEntry } from "../schema";

const entry: ResearchEntry = {
  slug: "self-evolving-agent-harness",
  title: "A self-evolving agent harness",
  type: "notes",
  status: "working-notes",
  year: 2026,
  abstract:
    "Design notes on a harness with a fixed kernel, ordered plugins, a single-change proposer, and a gate that keeps changes only if they beat measured noise. I claim no results yet.",
  tags: ["agents", "evals", "sandboxing", "Python"],
  links: [],
  project: "agent-harness",
  sections: [
    { id: "building", title: "What I’m building" },
    { id: "loop", title: "Kernel, plugins, and proposer" },
    { id: "gate", title: "Noise gate" },
    { id: "splits", title: "What the proposer never sees" },
    { id: "core", title: "Domain-agnostic core" },
    { id: "trust", title: "Three trust boundaries" },
    { id: "backends", title: "Backends and offline demo" },
  ],
};

export default entry;
