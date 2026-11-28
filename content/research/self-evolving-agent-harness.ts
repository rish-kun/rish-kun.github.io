import type { ResearchEntry } from "./types";

/**
 * Source: the harness entry in docs/copy/portfolio-copy.md and the owner's
 * addendum in docs/copy/brief-common.md (both from the private harness README).
 * Design notes only: no numbers and no results are claimed, and nothing links
 * to the repository.
 */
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
  sources: [
    {
      label: "The harness README",
      detail: "The repository is private, so it is not linked.",
    },
  ],
  body: [
    { kind: "heading", id: "what", text: "What it is" },
    {
      kind: "paragraph",
      text: "This is a Python harness that iterates on an agent’s plugins and loop against paired, noise-gated evals inside isolated sandboxes. It is domain-agnostic: what the agent works on is supplied from outside the core. [@1]",
    },
    {
      kind: "note",
      label: "Status",
      text: "These are design notes for work in progress. I describe how the harness is built. I don’t claim any results, and the repository is private.",
    },

    { kind: "heading", id: "loop", text: "Kernel, plugins and a proposer" },
    {
      kind: "paragraph",
      text: "A fixed agent loop, the kernel, runs an ordered list of small plugins. A proposer model reads past results and proposes one change at a time.",
    },
    {
      kind: "figure",
      id: "iteration",
      caption:
        "One iteration. The proposer suggests a single change, the change is run on paired tasks, and the gate decides whether it stays.",
      figure: {
        type: "flow",
        steps: [
          { title: "Proposer", detail: "Reads past results" },
          { title: "One change", detail: "To a plugin, rarely to the kernel" },
          { title: "Paired runs", detail: "Same task, same seed" },
          { title: "Gate", detail: "Keeps it only if it beats measured noise" },
        ],
        loop: "Next iteration",
      },
    },

    { kind: "heading", id: "gate", text: "The noise gate" },
    {
      kind: "paragraph",
      text: "The gate keeps a change only if it beats measured noise on paired tasks.[^] The noise is measured by repeated baseline runs.",
      note: "Paired means the same task and the same seed.",
    },
    {
      kind: "paragraph",
      text: "The two parts of the agent move at different speeds:",
    },
    {
      kind: "table",
      caption: "How often each part changes, and what a change has to clear.",
      head: ["Part", "Changes", "Bar"],
      rows: [
        ["Plugins", "Every iteration", "Beat measured noise on paired tasks"],
        ["Kernel", "Rarely, only after the plugin search plateaus", "A much higher bar"],
      ],
      mono: [],
    },

    { kind: "heading", id: "splits", text: "Splits the proposer cannot see" },
    {
      kind: "paragraph",
      text: "Tasks are split into search, validation and test sets. The proposer never sees validation or test. Test is only run by the final report, and every look at it is logged.",
    },

    { kind: "heading", id: "core", text: "A core that never names a domain" },
    {
      kind: "paragraph",
      text: "The core never names a domain, a tool, a language or an answer format, and a grep test enforces that. What the agent works on comes from swappable evaluator modules. Two ship with it: a toy evaluator and a codegen evaluator.",
    },

    { kind: "heading", id: "trust", text: "Three trust boundaries" },
    {
      kind: "paragraph",
      text: "Trust is separated across three boundaries: a host CLI process, a core in its own sandbox, and one sandboxed worker per task.",
    },
    {
      kind: "figure",
      id: "boundaries",
      caption: "The three boundaries, and what is allowed to cross them.",
      figure: {
        type: "panels",
        panels: [
          { title: "Host CLI", tag: "Process", detail: "Brokers every model and tool call" },
          { title: "Core", tag: "Sandbox", detail: "Runs in its own sandbox" },
          { title: "Workers", tag: "Sandbox per task", detail: "One sandboxed worker for each task" },
        ],
        across: "Model and tool calls go through the host over JSON lines. Network egress is allow-listed.",
      },
    },

    { kind: "heading", id: "backends", text: "Backends" },
    {
      kind: "paragraph",
      text: "The harness runs against Claude or any OpenAI-compatible server, including local models served by Ollama or vLLM. An offline demo runs the whole story on mock models.",
    },

    { kind: "heading", id: "limits", text: "What is not here" },
    {
      kind: "list",
      items: [
        "No numbers and no results. None are public.",
        "No link. The repository is private.",
      ],
    },
  ],
};

export default entry;
