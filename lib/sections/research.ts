import { research, researchHref } from "@/content/research";
import type { PageSection } from "./types";

/** Every entry ends with its notes on paper and its sources as the last exhibit (components/research EndMatter). */
const END: PageSection[] = [
  { id: "notes", title: "Notes" },
  { id: "sources", title: "Sources" },
];

/**
 * Sections of each research page, listed in the sidebar under the current
 * entry and in "On this page" on small screens. They come from `sections`
 * in the entry's meta.ts, followed by Notes and Sources. The index has no
 * sections of its own: its entries are already listed under Research.
 */
export function researchSections(): Record<string, PageSection[]> {
  const out: Record<string, PageSection[]> = {};
  for (const e of research) {
    out[researchHref(e.slug)] = [...(e.sections ?? []).map((s) => ({ id: s.id, title: s.title })), ...END];
  }
  return out;
}
