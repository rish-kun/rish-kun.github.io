"use client";

import { useState, type ReactNode } from "react";
import type { ResearchType } from "@/content/research/schema";

/**
 * One quiet row of type filters over the index. The cards are rendered on
 * the server and passed in; choosing a type sets `data-show` here, and
 * research.css hides the cards (and the year headings) of every other
 * type. Without JavaScript everything stays listed.
 */
export function ResearchFilter({
  types,
  total,
  children,
}: {
  types: { type: ResearchType; label: string; count: number }[];
  total: number;
  children: ReactNode;
}) {
  const [show, setShow] = useState<ResearchType | "all">("all");
  const shown = show === "all" ? total : (types.find((t) => t.type === show)?.count ?? 0);
  return (
    <>
      <div className="rs-filter" role="group" aria-label="Filter entries by type">
        <button type="button" aria-pressed={show === "all"} onClick={() => setShow("all")}>
          All <span>{total}</span>
        </button>
        {types.map((t) => (
          <button key={t.type} type="button" aria-pressed={show === t.type} onClick={() => setShow(t.type)}>
            {t.label} <span>{t.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {show === "all" ? "" : `Showing ${shown} of ${total} entries.`}
      </p>
      <div className="rs-list" data-show={show}>
        {children}
      </div>
    </>
  );
}
