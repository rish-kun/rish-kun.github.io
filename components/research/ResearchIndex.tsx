"use client";

import { useMemo, useState, type ReactNode } from "react";
import { typeLabel, type ResearchType } from "@/content/research/schema";

export interface IndexEntry {
  slug: string;
  type: ResearchType;
  year: number;
  /** The entry's card, rendered on the server (components/research/ResearchCard.tsx). */
  card: ReactNode;
}

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

function Cards({ entries, label }: { entries: IndexEntry[]; label: string }) {
  return (
    <div className="cards rs-index">
      <ul className="kit-cards" aria-label={label}>
        {entries.map((e) => (
          <li key={e.slug}>{e.card}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The entries as cards. One or two render as a plain pair. From six entries
 * a type filter appears, and as soon as entries span more than one year
 * they are grouped under year headings. Without JavaScript everything is
 * listed. Only the filter state lives here; the cards arrive rendered.
 */
export function ResearchIndex({ entries }: { entries: IndexEntry[] }) {
  const [type, setType] = useState<ResearchType | "all">("all");

  const types = useMemo(() => {
    const seen = new Map<ResearchType, number>();
    for (const e of entries) seen.set(e.type, (seen.get(e.type) ?? 0) + 1);
    return [...seen];
  }, [entries]);

  const showFilter = entries.length >= FILTER_FROM && types.length > 1;
  const shown = type === "all" ? entries : entries.filter((e) => e.type === type);

  const years = useMemo(() => {
    const groups = new Map<number, IndexEntry[]>();
    for (const e of shown) groups.set(e.year, [...(groups.get(e.year) ?? []), e]);
    return [...groups];
  }, [shown]);
  const grouped = new Set(entries.map((e) => e.year)).size > 1;

  return (
    <>
      {showFilter && (
        <div className="rs-filter" role="group" aria-label="Filter entries by type">
          <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>
            All <span>{entries.length}</span>
          </button>
          {types.map(([t, n]) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
              {typeLabel[t]} <span>{n}</span>
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {showFilter ? `Showing ${shown.length} of ${entries.length} entries.` : ""}
      </p>

      {grouped ? (
        years.map(([year, list]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <div className="rs-year">
              <h2 id={`year-${year}`}>{year}</h2>
              <span className="rs-count">
                {list.length} {list.length === 1 ? "entry" : "entries"}
              </span>
            </div>
            <Cards entries={list} label={`Research entries from ${year}`} />
          </section>
        ))
      ) : (
        <Cards entries={shown} label="Research entries" />
      )}
    </>
  );
}
