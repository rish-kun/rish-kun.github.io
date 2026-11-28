"use client";

import { useState } from "react";
import { EntryRow, PrivateMark, Rows, Tags } from "@/components/ui";
import s from "./projects.module.css";

export type LedgerItem = {
  slug: string;
  href: string;
  title: string;
  year: string;
  kind: string;
  strands: string[];
  summary: string;
  stack: string[];
  isPrivate: boolean;
};

/**
 * The rest of the projects as rows, with plain-text filters by strand. All
 * rows are in the HTML; the filter only hides the ones that do not match.
 */
export function ProjectLedger({ items, strands }: { items: LedgerItem[]; strands: string[] }) {
  const [strand, setStrand] = useState<string | null>(null);
  const shown = strand ? items.filter((p) => p.strands.includes(strand)) : items;
  const options = [
    { key: null as string | null, label: "All", count: items.length },
    ...strands.map((x) => ({ key: x as string | null, label: x, count: items.filter((p) => p.strands.includes(x)).length })),
  ].filter((o) => o.count > 0);

  return (
    <div>
      <div className={s.filters} role="group" aria-label="Filter projects by strand">
        {options.map((o) => (
          <button key={o.label} type="button" className={s.filter} aria-pressed={strand === o.key} onClick={() => setStrand(o.key)}>
            {o.label}
            <span>{o.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shown.length} of {items.length} projects.
      </p>
      <Rows label="Projects">
        {shown.map((p) => (
          <EntryRow
            key={p.slug}
            when={p.year}
            title={p.title}
            href={p.href}
            abstract={p.summary}
            side={
              <>
                <b>{p.kind}</b>
                {p.isPrivate ? <PrivateMark /> : <span>Public</span>}
              </>
            }
          >
            <Tags items={p.stack} className="mt-3" label="Stack" />
          </EntryRow>
        ))}
      </Rows>
    </div>
  );
}
