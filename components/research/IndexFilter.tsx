"use client";

import { useState } from "react";
import { typeLabel, type ResearchType } from "@/content/research/schema";
import { EntryList, type IndexItem } from "./EntryList";

/**
 * Filters the index by type. Only rendered once the index is long enough to
 * want it (see ResearchIndex), so today it ships no script. Without
 * JavaScript every entry is listed.
 */
export function IndexFilter({ items, grouped }: { items: IndexItem[]; grouped: boolean }) {
  const [type, setType] = useState<ResearchType | "all">("all");
  const types = new Map<ResearchType, number>();
  for (const i of items) types.set(i.type, (types.get(i.type) ?? 0) + 1);
  const shown = type === "all" ? items : items.filter((i) => i.type === type);

  return (
    <>
      <div className="rs-filter" role="group" aria-label="Filter entries by type">
        <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>
          All <span>{items.length}</span>
        </button>
        {[...types].map(([t, n]) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
            {typeLabel[t]} <span>{n}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shown.length} of {items.length} entries.
      </p>
      <EntryList items={shown} grouped={grouped} />
    </>
  );
}
