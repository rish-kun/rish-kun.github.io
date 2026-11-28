/**
 * Design notes only. The repository is private: no link, no repo URL, and no
 * results or measurements. Facts come from the harness entry in the copy doc.
 */
import type { ResearchBody } from "./types";

export const body: ResearchBody = {
  blocks: [
    { kind: "h2", id: "idea", title: "The idea" },
    {
      kind: "p",
      text: "The harness iterates on an agent’s plugins and loop, and keeps a change only when paired, noise-gated evals support it. It is written in Python and does not depend on any one domain.",
    },
    {
      kind: "p",
      text: "A fixed agent loop, the *kernel*, runs an ordered list of small plugins. A proposer model reads the results of past runs and proposes one change at a time. A gate decides whether the change stays.",
    },
    {
      kind: "figure",
      figure: "loop",
      caption: "One iteration. The proposer suggests a single change, and the gate decides whether it stays.",
    },
    {
      kind: "p",
      text: "These are design notes. The work is in progress and I am not claiming results.[^1]",
    },

    { kind: "h2", id: "gate", title: "A gate that measures noise first" },
    {
      kind: "p",
      text: "Agent runs vary from one run to the next, so the gate compares a candidate with the baseline on paired tasks: the same task with the same seed. The noise is measured from repeated baseline runs, and a change is kept only if it beats that noise.",
    },
    {
      kind: "p",
      text: "Plugins and the kernel are held to different bars. Plugins change every iteration. The kernel changes rarely, only after the plugin search plateaus, and under a much higher bar.",
    },
    {
      kind: "table",
      caption: "What is allowed to change, and when.",
      columns: [{ label: "Part" }, { label: "Changes" }, { label: "Bar" }],
      rows: [
        ["Plugins", "Every iteration, one change at a time", "Beat measured noise on paired tasks"],
        ["Kernel", "Rarely, only after the plugin search plateaus", "Much higher"],
      ],
    },

    { kind: "h2", id: "core", title: "A core that names no domain" },
    {
      kind: "p",
      text: "The core never names a domain, a tool, a language or an answer format, and a grep test enforces that. What the agent works on comes from swappable evaluator modules. Two ship with it: a toy evaluator and a codegen evaluator.",
    },

    { kind: "h2", id: "trust", title: "Three trust boundaries" },
    {
      kind: "p",
      text: "The harness runs as three kinds of process: a host CLI process, a core in its own sandbox, and one sandboxed worker per task.",
    },
    {
      kind: "figure",
      figure: "trust",
      caption: "Model and tool calls leave a sandbox only through the host.",
    },
    {
      kind: "p",
      text: "Model and tool calls are brokered by the host over JSON lines, and network egress is allow-listed.",
    },

    { kind: "h2", id: "splits", title: "Splits the proposer cannot see" },
    {
      kind: "p",
      text: "Tasks are divided into search, validation and test splits. The proposer never sees validation or test. Test is run only by the final report, and every look at it is logged.",
    },
    {
      kind: "table",
      caption: "The three splits.",
      columns: [{ label: "Split" }, { label: "Proposer" }, { label: "Rule" }],
      rows: [
        ["Search", "Not withheld", "Used for the search"],
        ["Validation", "Never sees it", "Kept from the proposer"],
        ["Test", "Never sees it", "Run only by the final report; every look is logged"],
      ],
    },

    { kind: "h2", id: "backends", title: "Backends and the demo" },
    {
      kind: "p",
      text: "The model backend is any OpenAI-compatible server, which includes local models through Ollama or vLLM, or Claude. An offline demo runs the whole story on mock models in about 30 seconds.",
    },

    { kind: "h2", id: "status", title: "What these notes leave out" },
    {
      kind: "list",
      ruled: true,
      items: [
        "Results. None are public, so none are quoted here.",
        "Code. The repository is private, so there is no link.",
      ],
    },
  ],

  notes: [
    {
      text: "The project page has the same facts in short form.",
      source: { label: "Self-evolving agent harness", href: "/projects/agent-harness/" },
    },
  ],

  sources: ["The harness repository’s README. The repository is private, so it is not linked."],
};
