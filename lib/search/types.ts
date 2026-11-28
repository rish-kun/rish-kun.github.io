/**
 * The ⌘K index. Everything the palette can find is a SearchItem, produced
 * at build time by the source files in lib/search/sources/ and served as
 * /search-index.json.
 */

export const SEARCH_GROUPS = ["Pages", "Projects", "Research", "Numbers", "Glossary", "Experience", "Actions"] as const;
export type SearchGroup = (typeof SEARCH_GROUPS)[number];

/** Things the palette does instead of navigating. */
export type SearchAction = "copy-email" | "print" | "theme-system" | "theme-light" | "theme-dark";

export interface SearchItem {
  /** Unique across the whole index. */
  id: string;
  group: SearchGroup;
  /**
   * Section address in the handbook ("1.2", "2.1.4", "A"). Filled in for
   * every internal href by lib/search/index.ts; typing it in ⌘K goes there.
   */
  no?: string;
  /** Main text. For a number, the value itself ("~10.9 ms"). */
  title: string;
  /** Dimmed text after the title. */
  subtitle?: string;
  /** Short mono label on the right ("2026", "PDF", "Private"). */
  hint?: string;
  /** Internal path with trailing slash, a #hash, or an external URL. */
  href?: string;
  action?: SearchAction;
  /** Extra words to match on that are not displayed. */
  keywords?: string;
  /** Shown before anything is typed. */
  suggested?: boolean;
}
