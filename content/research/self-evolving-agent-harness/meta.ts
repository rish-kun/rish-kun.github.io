import type { ResearchEntry } from "../schema";

const entry: ResearchEntry = {
  slug: "self-evolving-agent-harness",
  title: "A self-evolving agent harness",
  type: "notes",
  status: "working-notes",
  year: 2026,
  abstract:
    "My design notes on a harness with a fixed kernel, an ordered list of plugins, a proposer that suggests one change at a time, and a gate that keeps a change only if it beats measured noise. I claim no results yet.",
  tags: ["agents", "evals", "sandboxing", "Python"],
  links: [],
  project: "agent-harness",
  sections: [
    { id: "building", title: "What I’m building" },
    { id: "loop", title: "Kernel, plugins and the proposer" },
    { id: "gate", title: "The noise gate" },
    { id: "splits", title: "What the proposer never sees" },
    { id: "core", title: "A core that names no domain" },
    { id: "trust", title: "Three trust boundaries" },
    { id: "backends", title: "Backends and the offline demo" },
    { id: "not-claimed", title: "What these notes don’t claim" },
  ],
};

export default entry;
