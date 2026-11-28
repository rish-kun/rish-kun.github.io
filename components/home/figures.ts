/**
 * The two drawings on Home, as data. Every label is taken from the
 * project's own copy (`details` in content/projects.ts and the ledes in
 * components/projects/extras.ts); nothing here adds a fact.
 */
export interface FlowNode {
  title: string;
  /** Mono line under the title. */
  sub?: string;
  /** Callout number, when the node is a numbered step. */
  n?: number;
  /** Label on the arrow leaving this node. */
  edge?: string;
  /** Index into `zones`. Consecutive nodes in one zone are boxed together. */
  zone?: number;
}

export interface FlowFigure {
  /** What the drawing shows, for screen readers. */
  alt: string;
  /** Short bold opening of the caption. */
  lead: string;
  zones?: string[];
  nodes: FlowNode[];
}

export const homeFigures: Record<string, FlowFigure> = {
  "claude-tracker": {
    alt: "On each developer’s machine, session transcripts are parsed by cctrack, a Rust CLI. Counts and session metadata go to a Go API, then Postgres, then the dashboard.",
    lead: "What crosses the line.",
    zones: ["On each developer’s machine", "Server"],
    nodes: [
      { title: "Session transcripts", sub: "Claude Code", zone: 0 },
      { title: "cctrack", sub: "Rust CLI", zone: 0, edge: "counts and session metadata" },
      { title: "Go API", sub: "Google OAuth", zone: 1 },
      { title: "Postgres", sub: "Neon", zone: 1 },
      { title: "Dashboard", sub: "React", zone: 1 },
    ],
  },
  "semantic-cache": {
    alt: "A prompt is checked for an exact match, then scanned against stored embeddings; on a miss the model is called and the result is indexed.",
    lead: "The lookup path.",
    nodes: [
      { title: "Prompt" },
      { title: "Exact match", sub: "normalized", n: 1, edge: "miss" },
      { title: "SIMD scan", sub: "FlatVectorStore", n: 2, edge: "miss" },
      { title: "LLM call", sub: "then index it", n: 3 },
    ],
  },
};
