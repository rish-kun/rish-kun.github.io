import type { ReactNode } from "react";

export type ResearchType = "Study" | "Paper" | "Notes" | "Experiment";

/** Honest by vocabulary. Anything short of “Published” says so. */
export type ResearchStatus = "Working notes" | "In progress" | "Published";

export type ResearchLink = { label: string; href: string };

export type ResearchMeta = {
  slug: string;
  title: string;
  /**
   * "YYYY", "YYYY-MM" or "YYYY-MM-DD". Only as precise as you can source:
   * the site shows exactly what is written here, never a guessed month.
   */
  date: string;
  type: ResearchType;
  status: ResearchStatus;
  /** One or two sentences for rows and Home. */
  summary: string;
  /** The full abstract for the entry page. */
  abstract: string;
  tags: string[];
  /**
   * The finding, as one sourced figure for the aside of a row.
   * Use { value: "—", caption: "no results claimed yet" } when there is none.
   * value ≤ 10 characters, caption ≤ 26.
   */
  evidence: { value: string; caption: string };
  /** true = the entry reports measured results (filled dot). false = hollow dot. */
  hasResults: boolean;
  /** Slug of the related project in content/projects.ts, if any. */
  project?: string;
  links: ResearchLink[];
};

export type ResearchEntry = {
  meta: ResearchMeta;
  /** The long-form body. Optional so an entry can exist as metadata first. */
  Body?: () => ReactNode;
};
