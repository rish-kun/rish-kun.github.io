/**
 * The research schema. One entry = one metadata file in this folder
 * (`<slug>.ts`) registered in `index.ts`. See CONTENT.md.
 */

export type ResearchType = "study" | "paper" | "notes" | "experiment";
export type ResearchStatus = "complete" | "working-notes" | "in-progress";

export const typeLabel: Record<ResearchType, string> = {
  study: "Study",
  paper: "Paper",
  notes: "Notes",
  experiment: "Experiment",
};

export const statusLabel: Record<ResearchStatus, string> = {
  complete: "Complete",
  "working-notes": "Working notes",
  "in-progress": "In progress",
};

export type ResearchLink = { label: string; href: string };

export type ResearchMeta = {
  slug: string;
  title: string;
  /** A short italic line above the title, e.g. "A study, with a negative result". */
  kicker?: string;
  /**
   * `year` is required. Only add `month` (1–12) when the date is sourced;
   * the site prints "2026" without it. `order` breaks ties within a year
   * (higher is newer).
   */
  date: { year: number; month?: number; order?: number };
  type: ResearchType;
  status: ResearchStatus;
  /** Two or three sentences. Shown on the index, on Home and as the standfirst. */
  abstract: string;
  tags: string[];
  /** Code, data, PDFs. Empty for private work. */
  links: ResearchLink[];
  /** Slug in content/projects.ts, when the entry belongs to a project. */
  project?: string;
};

/* ────────────────────────────────────────────────────────────────────
   Bodies. A body is a list of typed blocks in `<slug>.body.ts`, registered
   in `bodies.ts`. See README.md in this folder.
   ──────────────────────────────────────────────────────────────────── */

/** A margin note. `[^n]` in a paragraph refers to `notes[n-1]`. Text is rich. */
export type Sidenote = { text: string; source?: { label: string; href: string } };

export type TableColumn = {
  label: string;
  /** Numbers read better right-aligned. */
  align?: "left" | "right";
  /** Set in the mono face (model names, numbers, paths). */
  mono?: boolean;
};

export type Block =
  /** A numbered section heading. `id` is the anchor and the contents entry. */
  | { kind: "h2"; id: string; title: string }
  | { kind: "h3"; title: string }
  /** rich. A `[^n]` here puts note n in the margin beside this paragraph. */
  | { kind: "p"; text: string }
  /** rich items. `ruled` draws a hairline between items (for limits, caveats). */
  | { kind: "list"; items: string[]; ordered?: boolean; ruled?: boolean }
  /** A pull quote. Use once per entry at most. */
  | { kind: "quote"; text: string }
  /** A listing. `caption` is rich. Lines starting with "#" are dimmed, "$ " marks a prompt. */
  | { kind: "code"; code: string; caption?: string }
  /**
   * A table. Cells are rich strings. `wide` lets it extend into the margin.
   * `mark` picks out cells as [row, column] pairs (zero-based) in the accent.
   */
  | {
      kind: "table";
      caption?: string;
      columns: TableColumn[];
      rows: string[][];
      wide?: boolean;
      mark?: [number, number][];
    }
  /** A drawn figure: a key in components/research/figures/index.ts. */
  | { kind: "figure"; figure: string; caption: string; wide?: boolean };

export type ResearchBody = {
  blocks: Block[];
  notes?: Sidenote[];
  /** rich. The documents the entry rests on, listed at the end. */
  sources?: string[];
};
