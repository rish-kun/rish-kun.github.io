/**
 * Optional extras for a project's detail page, keyed by slug. A project with
 * no entry here still gets a complete page from content/projects.ts; this file
 * only adds the first-person overview, a short title per "how it works" step,
 * and the labels that tie a project to the commit history.
 *
 * Every sentence traces to docs/copy/portfolio-copy.md or the project's public
 * README. Do not add motivations, dates or results that are not in a source.
 */

export type ProjectDetail = {
  /** First-person overview: what it is and why it is built this way. */
  intro?: string[];
  /** One short title per entry in the project's `how`, in the same order. */
  steps?: string[];
  /** A one-line status, shown beside the overview. */
  status?: string;
  /** Shown as "Role" when no role in content/experience.ts links to the project. */
  role?: string;
  /** Labels in content/data/timeline.json whose commits belong to this project. */
  timeline?: string[];
};

export const projectDetails: Record<string, ProjectDetail> = {
  "claude-tracker": {
    intro: [
      "I built claude-tracker to track Claude Code plan usage across a team that shares Claude subscriptions. Each person runs cctrack, a standalone Rust CLI that reads their Claude Code session transcripts on their own machine.",
      "The line I hold is the one in the frame above. Prompts, responses and file contents never leave the machine. What reaches the Go API is token counts, model usage, speed and session metadata, and a Claude Code plugin uploads them after every turn.",
    ],
    steps: ["Parse locally, upload counts", "Sign-in and the plugin", "Shared account pools", "CI and releases"],
    timeline: ["claude-tracker"],
  },
  "semantic-cache": {
    intro: [
      "semantic-cache (the binary is llmcache) sits in front of an OpenAI-compatible LLM API. It tries an exact match first, then a nearest-neighbour search over prompt embeddings. On a miss it calls the LLM and indexes the result.",
      "I kept the vector store flat on purpose. Scanning 100,000 768-d vectors takes about 11 ms, against the 90–100 ms median embedding latency of the two larger local models I tested, so search is not the bottleneck at this scale.",
      "I don’t quote a semantic hit rate. None of the three local embedding models I evaluated cleared the bar of zero held-out false hits and at least 20% paraphrase recall.",
    ],
    steps: [
      "Exact match, then a flat SIMD scan",
      "A memory budget with cost-aware eviction",
      "Checksummed snapshots",
      "An offline eval with hard negatives",
    ],
    timeline: ["semantic-cache"],
  },
  "fest-backend": {
    intro: [
      "I run backend infrastructure for BITS Pilani’s cultural and technical fests through the Department of Visual Media. This is the Django backend behind registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE.",
    ],
    steps: ["What it carried", "Email and notifications", "How it is operated"],
    timeline: ["BITS fest backends (Oasis & Apogee)"],
  },
  "university-admin-systems": {
    intro: [
      "Alongside the fests I work on the university’s own administrative systems: the hostel allocation portal, the Student Welfare Division portal redesign, and internal ERP and complaints workflows.",
    ],
    steps: ["Hostel allocation", "Welfare portal, ERP and complaints"],
    timeline: ["BITS student welfare portal", "Campus systems (ERP, complaints)"],
  },
  "self-evolving-harness": {
    intro: [
      "A harness that improves an agent by changing its plugins and its loop, and keeps a change only when it beats measured noise. The repository is private and I am not quoting results; the design is written up in the research notes.",
    ],
    steps: [
      "A kernel, plugins and a proposer",
      "A core that names no domain",
      "Three trust boundaries",
      "Search, validation and test splits",
    ],
    status: "In progress",
  },
  hushnote: {
    intro: [
      "Hushnote records the audio a Mac is playing, transcribes it on-device, attributes speakers, and keeps the result as a notebook. Cloud summarizers are optional and receive transcript text only after you select one.",
    ],
    steps: ["Capture", "Speech", "Summaries with citations"],
    status: "Developer-signed prototype",
    timeline: ["hushnote"],
  },
  dealproof: {
    intro: [
      "Built for ContextCon 05, DealProof does the first-pass screening of an acquisition or investment target. It confirms which legal entity a company is, checks each claim the seller makes against independent records, and decides the next step by fixed rules.",
      "A person approves any message before it goes to the seller, and it is sent once.",
    ],
    steps: ["Identity, then a claim ledger", "Rules decide, not the model", "Resumable workers, budgets and approval"],
    timeline: ["DealProof (ContextCon)"],
  },
  openlane: {
    role: "Solo project",
    timeline: ["Openlane: job & internship finder"],
  },
};

export function getProjectDetail(slug: string): ProjectDetail {
  return projectDetails[slug] ?? {};
}
