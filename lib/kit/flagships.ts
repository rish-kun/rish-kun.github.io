/**
 * The words inside the two flagship diagrams, as data, taken from the
 * public READMEs. The project pages draw them with the kit's <TrackerFlow>
 * and <CachePipeline> (components/projects/bodies/), so this file is the
 * one place those words live. The numbered steps under each diagram are in
 * the bodies; if a step changes there, change the matching box here.
 */

export interface FlowNode {
  /** Ties the box to a numbered step in the page text. Boxes without one are data at rest. */
  n?: number;
  title: string;
  detail: string;
  /** Part of `detail` to set in mono (an API path, a binary). */
  mono?: string;
}

export const trackerFlow = {
  label: "How usage gets from a developer’s machine to the dashboard",
  local: {
    title: "On each developer’s machine",
    nodes: [
      { n: 1, title: "Claude Code + plugin", detail: "Hooks gate the session on login and run the CLI after every turn" },
      { title: "Session transcripts", detail: "Local files" },
      { n: 2, title: "cctrack", detail: "Rust CLI, one self-contained binary" },
    ] as FlowNode[],
    joins: ["writes", "parsed by"],
    keep: { title: "Never leaves", detail: "Raw prompts, responses, file contents" },
  },
  wire: {
    n: 3,
    title: "HTTPS upload",
    items: ["Token counts", "Model and speed", "Session metadata", "Optional 1–2 line summary"],
  },
  server: {
    title: "Deployed once",
    nodes: [
      { n: 4, title: "Go API", detail: "/api/*, Google sign-in restricted to allowed domains or emails", mono: "/api/*" },
      { title: "Neon Postgres", detail: "Usage per response and per session" },
      { n: 5, title: "React dashboard", detail: "Your usage; admins see the whole team and can revoke tokens" },
    ] as FlowNode[],
    /** The API stores usage in Postgres, and the dashboard reads it through the API (apps/web/src/api/hooks.ts). */
    joins: ["stores", "serves usage to"],
  },
};

export interface PipelineStage {
  n: number;
  title: string;
  detail: string;
  /** Label on the line coming into this stage: what is passed on. */
  via?: string;
  /** A way out: the request is answered here. */
  exit?: { title: string; detail: string };
}

export const cachePipeline: { label: string; stages: PipelineStage[] } = {
  label: "The request pipeline, from prompt to stored response",
  stages: [
    {
      n: 1,
      title: "Normalize, then look up the exact key",
      detail: "A whitespace or case variant of a stored prompt hits here, with no embedding call",
      exit: { title: "Exact hit", detail: "Return the stored response" },
    },
    {
      n: 2,
      via: "miss",
      title: "Embed the prompt",
      detail: "One call to the embedding model: 90–100 ms median on the two larger local models",
    },
    {
      n: 3,
      via: "embedding",
      title: "Scan every stored vector",
      detail: "FlatVectorStore with NEON and AVX2 dot products: ~10.9 ms (2.99× scalar, 26.1 GiB/s) for 100,000 × 768 on Apple Silicon (NEON)",
    },
    {
      n: 4,
      via: "best score",
      title: "Compare with the threshold",
      detail: "A hit refreshes the entry’s eviction priority",
      exit: { title: "Semantic hit", detail: "Return the neighbour’s response" },
    },
    {
      n: 5,
      via: "no match meets the threshold",
      title: "Call the LLM",
      detail: "API keys rotate round-robin and switch immediately on HTTP 429",
    },
    {
      n: 6,
      via: "response",
      title: "Store, account, evict",
      detail: "Index the entry, charge the memory budget, evict via Greedy-Dual-Size, and checkpoint every 100 retained writes (configurable)",
    },
  ],
};
