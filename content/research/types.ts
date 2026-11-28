import type { LinkItem } from "../types";

export type ResearchType = "study" | "paper" | "notes" | "experiment";
export type ResearchStatus = "working-notes" | "in-progress" | "published";

export const researchTypeLabel: Record<ResearchType, string> = {
  study: "Study",
  paper: "Paper",
  notes: "Notes",
  experiment: "Experiment",
};

/** `settled` draws a filled status dot; otherwise the dot is hollow. */
export const researchStatusLabel: Record<ResearchStatus, { label: string; settled: boolean }> = {
  "working-notes": { label: "Working notes", settled: true },
  "in-progress": { label: "In progress", settled: false },
  published: { label: "Published", settled: true },
};

/**
 * Inline text is a string with a small markup convention, parsed by
 * components/research/Inline.tsx:
 *
 *   `code`            inline code
 *   **strong**        emphasis by weight
 *   *em*              italic
 *   [label](href)     link (internal routes, files and external URLs)
 *   [@2]              citation of source no. 2 in the entry's `sources`
 *   [^]               where a paragraph's note reference sits (default: the end)
 */
export type Inline = string;

/** Grouped horizontal bars. Every bar shows its value as text. */
export type BarsFigure = {
  type: "bars";
  /** Unit shown after each value, e.g. "µs". */
  unit: string;
  /** One or two series. The last one is drawn in the accent colour. */
  series: string[];
  groups: { label: string; values: number[] }[];
};

/** A sequence of steps joined by arrows. `loop` adds a return line from the last step to the first. */
export type FlowFigure = {
  type: "flow";
  steps: { title: string; detail?: string }[];
  /** Label for the return line, e.g. "next iteration". */
  loop?: string;
};

/** Side-by-side bounded panels, e.g. processes or trust boundaries, with an optional line under them. */
export type PanelsFigure = {
  type: "panels";
  panels: { title: string; tag?: string; detail: string }[];
  /** A line of text under all panels, for what crosses between them. */
  across?: string;
};

export type FigureSpec = BarsFigure | FlowFigure | PanelsFigure;

/** Body blocks for the long-form reading layout. Numbering (sections, figures, tables, notes) is automatic. */
export type Block =
  /** Level 2 headings are numbered and listed in Contents. */
  | { kind: "heading"; id: string; text: string; level?: 2 | 3 }
  /** `note` becomes a numbered sidenote (in the margin on wide screens, after the paragraph otherwise). */
  | { kind: "paragraph"; text: Inline; note?: Inline }
  | { kind: "list"; ordered?: boolean; items: Inline[] }
  /** `numeric` lists the right-aligned columns; `mono` the columns set in mono (default: the first). */
  | {
      kind: "table";
      caption?: Inline;
      head: string[];
      rows: string[][];
      numeric?: number[];
      mono?: number[];
    }
  | { kind: "figure"; id: string; caption: Inline; figure: FigureSpec }
  | { kind: "code"; lang?: string; code: string; caption?: Inline }
  | { kind: "quote"; text: Inline; by?: string }
  /** A set-off remark in the text column, e.g. a caveat. */
  | { kind: "note"; text: Inline; label?: string };

/** Where a fact comes from. Leave `href` out for sources that cannot be linked. */
export type Source = { label: string; href?: string; detail?: string };

export type ResearchEntry = {
  slug: string;
  /** Series number: entries read as No. 01, No. 02… */
  number: number;
  title: string;
  /** Only state what is sourced. Leave `month` out if it is not known. */
  date: { year: number; month?: number };
  type: ResearchType;
  status: ResearchStatus;
  /** Two or three sentences. Shown on the index and on Home. */
  abstract: string;
  tags: string[];
  /** Slug of the related project, if any. */
  project?: string;
  links: LinkItem[];
  /** Where the facts come from. Cite one in the body with [@n]. */
  sources: Source[];
  body: Block[];
};
