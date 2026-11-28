"use client";

import { useState } from "react";
import {
  formatResearchDate,
  researchHref,
  typeLabel,
  type ResearchMeta,
  type ResearchType,
} from "@/content/research";
import { cx, EntryRow, QuietLink, Rows, StatusMark, Tags } from "@/components/ui";
import { projectHref } from "@/content/projects";
import s from "./research.module.css";

/** Rows tighten once the list is longer than this. */
const COMPACT_AFTER = 6;

/**
 * The list of entries. Type filters appear once two types exist; entries are
 * grouped under year headings once they span more than one year.
 */
export function ResearchIndex({ entries }: { entries: ResearchMeta[] }) {
  const [filter, setFilter] = useState<ResearchType | "all">("all");

  const types = (Object.keys(typeLabel) as ResearchType[]).filter((t) => entries.some((e) => e.type === t));
  const shown = filter === "all" ? entries : entries.filter((e) => e.type === filter);
  const years = [...new Set(shown.map((e) => e.date.year))];
  const grouped = new Set(entries.map((e) => e.date.year)).size > 1;

  const rows = (list: ResearchMeta[]) => (
    <Rows>
      {list.map((r) => (
        <EntryRow
          key={r.slug}
          when={formatResearchDate(r.date)}
          title={r.title}
          href={researchHref(r.slug)}
          abstract={r.abstract}
          side={
            <>
              <b>{typeLabel[r.type]}</b>
              <StatusMark status={r.status} />
            </>
          }
        >
          <Tags items={r.tags} className="mt-3" />
          {r.links.length > 0 || r.project ? (
            <p className={s.entryLinks}>
              {r.links.map((l) => (
                <QuietLink key={l.href} href={l.href}>
                  {l.label}
                </QuietLink>
              ))}
              {r.project ? <QuietLink href={projectHref(r.project)}>Project page</QuietLink> : null}
            </p>
          ) : null}
        </EntryRow>
      ))}
    </Rows>
  );

  return (
    <div className={entries.length > COMPACT_AFTER ? s.compact : undefined}>
      {types.length > 1 ? (
        <div className={cx(s.filters, grouped && s.filtersGrouped)} role="group" aria-label="Filter by type">
          <span className={s.filtersLabel} aria-hidden="true">
            Show
          </span>
          <button type="button" className={s.filter} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All<span>{entries.length}</span>
          </button>
          {types.map((t) => (
            <button
              key={t}
              type="button"
              className={s.filter}
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
            >
              {typeLabel[t]}
              <span>{entries.filter((e) => e.type === t).length}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div aria-live="polite">
        {grouped
          ? years.map((year) => {
              const list = shown.filter((e) => e.date.year === year);
              return (
                <section key={year} aria-label={String(year)}>
                  <div className={s.year}>
                    <h3>{year}</h3>
                    <span>
                      {list.length} {list.length === 1 ? "entry" : "entries"}
                    </span>
                  </div>
                  {rows(list)}
                </section>
              );
            })
          : rows(shown)}
      </div>
    </div>
  );
}
