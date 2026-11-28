/**
 * Research entry schema. One entry = one folder under content/research/
 * with a `meta.ts` that default-exports a ResearchEntry. See CONTENT.md.
 */

export type ResearchType = "study" | "paper" | "notes" | "experiment";

export type ResearchStatus = "in-progress" | "working-notes" | "published" | "archived";

export interface ResearchLink {
  label: string;
  href: string;
}

export interface ResearchSection {
  /** The heading's id on the entry page. */
  id: string;
  title: string;
}

export interface ResearchEntry {
  slug: string;
  title: string;
  /** A shorter title for the sidebar. Falls back to `title`. */
  navTitle?: string;
  type: ResearchType;
  status: ResearchStatus;
  /** Always set. */
  year: number;
  /**
   * ISO date ("2026-11-28"), only when the date is real and sourced.
   * Leave it out otherwise and the site shows the year.
   */
  date?: string;
  /** ISO date of the last substantive edit, same rule as `date`. */
  updated?: string;
  /** Two or three sentences. Shown on the index, Home and the entry page. */
  abstract: string;
  tags: string[];
  links: ResearchLink[];
  /** Slug of the related project in content/projects.ts. */
  project?: string;
  /** H2 sections of the body, for ⌘K and "On this page". */
  sections?: ResearchSection[];
  /** Ids from `sections` linked beside the abstract, so a reader can go straight to them. Two at most. */
  jump?: string[];
}

export const typeLabel: Record<ResearchType, string> = {
  study: "Study",
  paper: "Paper",
  notes: "Notes",
  experiment: "Experiment",
};

export const statusLabel: Record<ResearchStatus, string> = {
  "in-progress": "In progress",
  "working-notes": "Working notes",
  published: "Published",
  archived: "Archived",
};

/** "2026", or "28 Nov 2026" when a real date is set. */
export function formatEntryDate(entry: Pick<ResearchEntry, "year" | "date">): string {
  if (!entry.date) return String(entry.year);
  const d = new Date(`${entry.date}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
