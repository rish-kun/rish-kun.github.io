/**
 * The research content model. One file per entry in this folder, registered in
 * index.ts. See CONTENT.md for the steps.
 */

export type ResearchType = "study" | "paper" | "notes" | "experiment";

export type ResearchStatus = "working-notes" | "in-progress" | "published";

export type ResearchLink = { label: string; href: string };

export type ResearchMeta = {
  /** URL segment: /research/<slug>/ */
  slug: string;
  title: string;
  /**
   * "YYYY", "YYYY-MM" or "YYYY-MM-DD". Use only the precision you can source;
   * a bare year renders as "2026".
   */
  date: string;
  type: ResearchType;
  status: ResearchStatus;
  /** Two or three sentences. Shown on Home, the index and the entry header. */
  abstract: string;
  tags: string[];
  links: ResearchLink[];
  /** Slug in content/projects.ts, when the entry belongs to a project. */
  project?: string;
  /** Hide from every list and from the build. */
  draft?: boolean;
};

export const typeLabels: Record<ResearchType, string> = {
  study: "Study",
  paper: "Paper",
  notes: "Notes",
  experiment: "Experiment",
};

export const statusLabels: Record<ResearchStatus, string> = {
  "working-notes": "Working notes",
  "in-progress": "In progress",
  published: "Published",
};

/** Which end of the horizon a status dot takes its colour from. */
export const statusTone: Record<ResearchStatus, "warm" | "cool" | "neutral"> = {
  "working-notes": "warm",
  "in-progress": "cool",
  published: "neutral",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026" → "2026", "2026-11" → "Nov 2026", "2026-11-03" → "3 Nov 2026". */
export function formatResearchDate(date: string): string {
  const [y, m, d] = date.split("-");
  if (!m) return y;
  const month = MONTHS[Number(m) - 1] ?? "";
  return d ? `${Number(d)} ${month} ${y}` : `${month} ${y}`;
}

export function researchYear(date: string): string {
  return date.slice(0, 4);
}
