"use client";

import { Fragment, type ReactNode, useState } from "react";
import { RowList } from "@/components/ui";
import { cx } from "@/lib/cx";

export type IndexItem = {
  slug: string;
  number: number;
  year: number;
  type: string;
  typeLabel: string;
  /** The rendered row (a <ResearchRow />), passed in from the server page. */
  row: ReactNode;
};

/** The type filter appears once the index is long enough to need it. */
const FILTER_FROM = 5;

/**
 * The list of entries. It grows in three steps:
 * a few entries are a plain list in series order; from five entries of more
 * than one type a type filter appears; once entries span more than one year
 * they are grouped by year, newest first.
 */
export function IndexList({ items }: { items: IndexItem[] }) {
  const [type, setType] = useState<string | null>(null);

  const types = [...new Map(items.map((i) => [i.type, i.typeLabel])).entries()];
  const years = [...new Set(items.map((i) => i.year))].sort((a, b) => b - a);
  const filterable = items.length >= FILTER_FROM && types.length > 1;
  const grouped = years.length > 1;

  const shown = type ? items.filter((i) => i.type === type) : items;
  const count = (t: string) => items.filter((i) => i.type === t).length;

  const chip =
    "inline-flex h-8 items-center gap-2 rounded border border-rule-2 px-2.5 text-[13px] leading-5 text-ink-2 " +
    "transition-colors duration-fast ease-site hover:border-accent hover:text-accent " +
    "aria-pressed:border-accent aria-pressed:bg-accent-wash aria-pressed:text-accent";

  return (
    <>
      {filterable ? (
        <div role="group" aria-label="Filter by type" className="mb-8 flex flex-wrap gap-2">
          <button type="button" aria-pressed={type === null} onClick={() => setType(null)} className={chip}>
            All <span className="num opacity-80">{items.length}</span>
          </button>
          {types.map(([t, label]) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(type === t ? null : t)}
              className={chip}
            >
              {label} <span className="num opacity-80">{count(t)}</span>
            </button>
          ))}
          <p aria-live="polite" className="sr-only">
            Showing {shown.length} of {items.length} entries
          </p>
        </div>
      ) : null}

      {grouped ? (
        years.map((year, yi) => {
          const inYear = shown.filter((i) => i.year === year).sort((a, b) => b.number - a.number);
          if (!inYear.length) return null;
          return (
            <section key={year} aria-label={String(year)} className={cx(yi > 0 && "mt-12")}>
              <p className="num mb-6 flex items-baseline justify-between border-b border-ink pb-2 text-[14px] font-medium leading-6">
                {year}
                <span className="t-small font-normal">
                  {inYear.length} {inYear.length === 1 ? "entry" : "entries"}
                </span>
              </p>
              <RowList>{inYear.map((i) => <Fragment key={i.slug}>{i.row}</Fragment>)}</RowList>
            </section>
          );
        })
      ) : (
        <RowList>{shown.map((i) => <Fragment key={i.slug}>{i.row}</Fragment>)}</RowList>
      )}
    </>
  );
}
