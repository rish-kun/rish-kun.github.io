/** Shared content types. See CONTENT.md for how to add things. */

export type LinkItem = { label: string; href: string };

/** A real number with its unit and what it measures. */
export type Figure = { value: string; unit?: string; label: string };

/** A short Japanese gloss shown beside an English label. Keep to standard nouns. */
export type Gloss = string;

export type ProjectGroup = "start-here" | "also-built" | "bits-pilani";
export type ProjectKind = "systems" | "agents" | "tools" | "campus";

/** A small data table on a project page. State the conditions in the caption. */
export type ProjectTable = {
  caption: string;
  head: string[];
  rows: string[][];
  /** Column indexes to right-align (numbers). */
  numeric?: number[];
  /** Column indexes to set in mono (names, paths, targets). */
  mono?: number[];
};

export type Project = {
  slug: string;
  name: string;
  /** Binary or short name, e.g. `cctrack`. */
  alias?: string;
  /** Display year, e.g. "2026" or "2025–26". */
  year: string;
  /** Sort key: larger is newer. */
  order: number;
  group: ProjectGroup;
  kind: ProjectKind;
  visibility: "public" | "private";
  /** One sentence. Used in rows and as the page description. */
  summary: string;
  /** "How it works" points, one paragraph each. */
  details: string[];
  /** Up to three headline numbers, each traceable to a README or the resume. */
  figures?: Figure[];
  stack: string[];
  /** Empty for private work. */
  links: LinkItem[];
  /** Slugs of related research entries. */
  research?: string[];
  /** Show on Home under "Selected work". */
  selected?: boolean;

  /* Optional, used by the project page (stage 2, projects). */
  /** What it is and why, in first person. One string per paragraph. */
  story?: string[];
  /** Short titles for `details`, same order. */
  detailTitles?: string[];
  /** My role, only where it is sourced. */
  role?: string;
  /** Tables of real numbers with their conditions. */
  tables?: ProjectTable[];
  /** Labels in content/timeline.json whose commits belong to this project. */
  timeline?: string[];
  /** One line shown where links would be, e.g. why there are none. */
  note?: string;
};

export type Role = {
  id: string;
  title: string;
  org: string;
  /** Display dates, e.g. "May 2026 – now". */
  dates: string;
  /** One sentence on what the organisation or role is. */
  context: string;
  /** One line for the Home snapshot. */
  short: string;
  bullets: string[];
  /** Show on Home. */
  snapshot?: boolean;
};

export type SkillGroup = { label: string; items: string[] };

export type School = { name: string; place: string; detail: string; years: string };

export type NowItem = { title: string; detail: string };
