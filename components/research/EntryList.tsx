import type { ReactNode } from "react";
import type { ResearchType } from "@/content/research/schema";

export interface IndexItem {
  slug: string;
  type: ResearchType;
  year: number;
  /** The entry's card, already rendered. */
  card: ReactNode;
}

/** `data-spot-group`: the pointer's light on one card also catches the edges of its neighbours. */
function Cards({ items, label }: { items: IndexItem[]; label: string }) {
  return (
    <div className="rs-entries-wrap">
      <ul className="rs-entries" aria-label={label} data-spot-group>
        {items.map((i) => (
          <li key={i.slug}>{i.card}</li>
        ))}
      </ul>
    </div>
  );
}

/** The cards, two across, under year headings once there is more than one year. No hooks, so the server and the filter both use it. */
export function EntryList({ items, grouped }: { items: IndexItem[]; grouped: boolean }) {
  if (!grouped) return <Cards items={items} label="Research entries" />;
  const years = new Map<number, IndexItem[]>();
  for (const i of items) years.set(i.year, [...(years.get(i.year) ?? []), i]);
  return [...years].map(([year, list]) => (
    <section key={year} className="rs-year" aria-labelledby={`year-${year}`}>
      <div className="rs-year-h">
        <h2 id={`year-${year}`}>{year}</h2>
        <span className="rs-count">
          {list.length} {list.length === 1 ? "entry" : "entries"}
        </span>
      </div>
      <Cards items={list} label={`Research entries from ${year}`} />
    </section>
  ));
}
