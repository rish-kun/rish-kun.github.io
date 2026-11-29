import type { ResearchEntry } from "@/content/research/schema";
import { EntryCard } from "./EntryCard";
import { EntryList, type IndexItem } from "./EntryList";
import { IndexFilter } from "./IndexFilter";

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

/**
 * The list of entries, one full-width card per row. As soon as entries span
 * more than one year they are grouped under year headings, and from six
 * entries a type filter appears. Until then nothing here needs a script: the
 * cards are rendered on the server and the filter is not loaded.
 */
export function ResearchIndex({ entries }: { entries: ResearchEntry[] }) {
  const grouped = new Set(entries.map((e) => e.year)).size > 1;
  const items: IndexItem[] = entries.map((e) => ({
    slug: e.slug,
    type: e.type,
    year: e.year,
    card: <EntryCard entry={e} as={grouped ? "h3" : "h2"} />,
  }));
  const filter = entries.length >= FILTER_FROM && new Set(entries.map((e) => e.type)).size > 1;
  return filter ? <IndexFilter items={items} grouped={grouped} /> : <EntryList items={items} grouped={grouped} />;
}
