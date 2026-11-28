"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Hue } from "@/content/wiki";
import { Icon } from "@/components/ui/Icon";

/**
 * Filters for the Projects database: one area at a time, and "public
 * source only". They sit on top of the views from components/db, which
 * are rendered once on the server with every project; this file only
 * decides which of those cards, rows and lanes show. Like the open view,
 * the filters are kept in the URL (?area=backend&source=public), so a link
 * can point at "the backend projects, as a table".
 *
 * Without script the buttons are hidden and every project shows.
 */

/** What the filters need to know about a project. Small and serialisable: it crosses from the server. */
export interface FilterItem {
  /** The project's page, e.g. "/projects/hushnote/". Cards and rows are matched on their link to it. */
  href: string;
  areas: string[];
  /** Public source. */
  open: boolean;
}

export interface FilterArea {
  name: string;
  hue: Hue;
}

interface Filters {
  areas: FilterArea[];
  area: string | null;
  open: boolean;
  shown: number;
  total: number;
  /** Projects in an area under the current source filter, so a pill's count is what pressing it would show. */
  countIn: (area: string | null) => number;
  setArea: (area: string | null) => void;
  setOpen: (open: boolean) => void;
  clear: () => void;
}

const Ctx = createContext<Filters | null>(null);

const AREA_PARAM = "area";
const SOURCE_PARAM = "source";
const slugOf = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

function useFilters(): Filters {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Filter controls must be used inside <FilterScope>");
  return ctx;
}

export function FilterScope({ items, areas, children }: { items: FilterItem[]; areas: FilterArea[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [area, setAreaState] = useState<string | null>(null);
  const [open, setOpenState] = useState(false);

  // The URL is read once; after that this component owns its two parameters.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const wanted = areas.find((a) => slugOf(a.name) === q.get(AREA_PARAM));
    if (wanted) setAreaState(wanted.name);
    if (q.get(SOURCE_PARAM) === "public") setOpenState(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<Filters>(() => {
    const write = (nextArea: string | null, nextOpen: boolean) => {
      setAreaState(nextArea);
      setOpenState(nextOpen);
      // Other parameters (the open view) are left as they are.
      const url = new URL(window.location.href);
      if (nextArea) url.searchParams.set(AREA_PARAM, slugOf(nextArea));
      else url.searchParams.delete(AREA_PARAM);
      if (nextOpen) url.searchParams.set(SOURCE_PARAM, "public");
      else url.searchParams.delete(SOURCE_PARAM);
      window.history.replaceState(null, "", url);
    };
    const countIn = (a: string | null) =>
      items.filter((i) => (!a || i.areas.includes(a)) && (!open || i.open)).length;
    return {
      areas,
      area,
      open,
      shown: countIn(area),
      total: items.length,
      countIn,
      setArea: (a) => write(a, open),
      setOpen: (o) => write(area, o),
      clear: () => write(null, false),
    };
  }, [items, areas, area, open]);

  // Show or hide what the server rendered. Every card, row and board card links to its project with the
  // same stretched link, so that link is the handle; nothing in components/db has to know about filters.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const keep = new Set(
      items.filter((i) => (!area || i.areas.includes(area)) && (!open || i.open)).map((i) => i.href),
    );
    el.querySelectorAll<HTMLAnchorElement>("a.stretch").forEach((a) => {
      const item = a.closest<HTMLElement>("li, tr");
      if (item) item.hidden = !keep.has(a.getAttribute("href") ?? "");
    });
    // A board lane counts its own cards, and goes when it has none left.
    el.querySelectorAll<HTMLElement>(".lane").forEach((lane) => {
      const left = lane.querySelectorAll("li:not([hidden])").length;
      lane.hidden = left === 0;
      const count = lane.querySelector(".lane-h .num");
      if (count) count.textContent = String(left);
      const name = lane.querySelector(".lane-h .chip")?.textContent;
      if (name) lane.setAttribute("aria-label", `${name}: ${left}`);
    });
  }, [items, area, open]);

  return (
    <Ctx.Provider value={value}>
      <div ref={root} className="pjx">
        {children}
      </div>
    </Ctx.Provider>
  );
}

/** The row of filter buttons. One copy sits at the top of each view's panel, under the tabs. */
export function FilterBar() {
  const f = useFilters();
  const filtered = f.area !== null || f.open;
  return (
    <>
      <div className="pjf">
        <div className="pjf-g" role="group" aria-label="Filter by area">
          <span className="pjf-l" aria-hidden="true">
            <Icon name="filter" size={13} />
            Area
          </span>
          <button type="button" className="pjf-b" aria-pressed={f.area === null} onClick={() => f.setArea(null)}>
            All
          </button>
          {f.areas.map((a) => (
            <button
              key={a.name}
              type="button"
              className={`pjf-b h-${a.hue}`}
              aria-pressed={f.area === a.name}
              onClick={() => f.setArea(f.area === a.name ? null : a.name)}
            >
              {a.name}
              <span className="sr-only">, {f.countIn(a.name)} projects</span>
            </button>
          ))}
        </div>
        <div className="pjf-g" role="group" aria-label="Filter by source">
          <button type="button" className="pjf-b" aria-pressed={f.open} onClick={() => f.setOpen(!f.open)}>
            <Icon name="code" size={13} />
            Public source only
          </button>
        </div>
        <p className="pjf-n">
          <span role="status">
            {filtered ? `${f.shown} of ${f.total} projects` : `${f.total} projects`}
          </span>
          {filtered && (
            <button type="button" className="pjf-x" onClick={f.clear}>
              Clear filters
            </button>
          )}
        </p>
      </div>
      {f.shown === 0 && (
        <p className="pjx-none">
          No project matches both filters.{" "}
          <button type="button" className="pjf-x" onClick={f.clear}>
            Clear filters
          </button>
        </p>
      )}
    </>
  );
}
