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
