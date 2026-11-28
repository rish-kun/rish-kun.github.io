import type { SearchItem } from "./types";
import { siteItems } from "./sources/site";
import { projectItems } from "./sources/projects";
import { researchItems } from "./sources/research";

/**
 * Builds the whole ⌘K index from the content files. Runs at build time
 * only (app/search-index.json/route.ts). To make something new findable,
 * return SearchItems for it from one of the sources, or add a source and
 * list it here.
 */
export function buildSearchIndex(): SearchItem[] {
  const items = [...siteItems(), ...projectItems(), ...researchItems()];
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) throw new Error(`Duplicate search item id: ${item.id}`);
    seen.add(item.id);
  }
  return items;
}

export const SEARCH_INDEX_URL = "/search-index.json";

export * from "./types";
export * from "./match";
