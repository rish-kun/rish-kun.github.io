import type { SearchItem } from "./types";
import { siteItems } from "./sources/site";
import { projectItems } from "./sources/projects";
import { researchItems } from "./sources/research";
import { addressOf } from "@/lib/handbook";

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
  // Every internal target gets its handbook address, so "1.2" or "4.3" finds it.
  return items.map((item) => {
    const no = item.no ?? (item.href ? addressOf(item.href) : undefined);
    return no ? { ...item, no } : item;
  });
}

export const SEARCH_INDEX_URL = "/search-index.json";

export * from "./types";
export * from "./match";
