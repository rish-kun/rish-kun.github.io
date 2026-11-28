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
 * Inline text is a plain string. Stage 2 (research) may widen this to a small
 * inline-markup convention (links, code, note references) if it needs one.
 */
export type Inline = string;

/** Body blocks for the long-form reading layout. Numbering (figures, tables, notes) is automatic. */
export type Block =
  | { kind: "heading"; id: string; text: string; level?: 2 | 3 }
  | { kind: "paragraph"; text: Inline; note?: Inline }
  | { kind: "list"; ordered?: boolean; items: Inline[] }
  | { kind: "table"; caption?: string; head: string[]; rows: string[][]; numeric?: number[] }
  | { kind: "figure"; id: string; caption: string }
  | { kind: "code"; lang?: string; code: string; caption?: string }
  | { kind: "quote"; text: Inline }
  | { kind: "note"; text: Inline };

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
  /** Where the facts come from. */
  sources: LinkItem[];
  body: Block[];
};
