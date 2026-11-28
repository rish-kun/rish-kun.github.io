"use client";

import { useMemo, useState, type ReactNode } from "react";
// Direct file imports: this is a client component, and the ui barrel would pull in more than it uses.
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SmartLink } from "@/components/ui/SmartLink";
import { Split } from "@/components/ui/Split";
import { Kind, StatusBadge, Tags } from "@/components/ui/Tag";
import { statusLabel, typeLabel, type ResearchStatus, type ResearchType } from "@/content/research/schema";
import { statusTone } from "./status";

export interface IndexEntry {
  slug: string;
  href: string;
  title: string;
  abstract: string;
  type: ResearchType;
  status: ResearchStatus;
  year: number;
  /** "2026", or a full date when the entry has a real one. */
  when: string;
  tags: string[];
  project?: { name: string; href: string };
  /** The entry's lead exhibit, from content/research/leads.tsx. */
  pane?: ReactNode;
  paneLabel?: string;
}

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

/**
 * The entries, one row each: the entry on paper, its lead exhibit in the
 * pane. One or two are plain rows. From six entries a type filter appears,
 * and as soon as entries span more than one year each year gets a heading.
 * Without JavaScript everything is listed.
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
  const grouped = new Set(entries.map((e) => e.year)).size > 1;

  return (
    <>
      {shown.map((e, i) => {
        const newYear = grouped && (i === 0 || shown[i - 1].year !== e.year);
        const inYear = shown.filter((x) => x.year === e.year).length;
        return (
          <Split
            key={e.slug}
            labelledBy={i === 0 ? "entries" : `entry-${e.slug}`}
            paneLabel={e.paneLabel ?? e.title}
            pane={e.pane}
            tight={i > 0 && !newYear}
          >
            {i === 0 && (
              <>
                <SectionHeader id="entries" title="Entries" />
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
              </>
            )}
            {newYear && (
              <p className="rs-year">
                <b>{e.year}</b>
                <span>
                  {inYear} {inYear === 1 ? "entry" : "entries"}
                </span>
              </p>
            )}
            <article className="proj rs-entry">
              <div className="meta-line">
                <Kind>{typeLabel[e.type]}</Kind>
                <span className="when">{e.when}</span>
                <StatusBadge tone={statusTone[e.status]}>{statusLabel[e.status]}</StatusBadge>
              </div>
              <div className="proj-top">
                <h3 id={`entry-${e.slug}`}>
                  <SmartLink href={e.href}>{e.title}</SmartLink>
                </h3>
              </div>
              <p>{e.abstract}</p>
              <Tags items={e.tags} label="Topics" />
              <div className="row-links">
                <SmartLink className="lnk" href={e.href}>
                  Read the {typeLabel[e.type].toLowerCase()} <span aria-hidden="true">→</span>
                </SmartLink>
                {e.project && (
                  <SmartLink className="lnk" href={e.project.href}>
                    Project: {e.project.name}
                  </SmartLink>
                )}
              </div>
            </article>
          </Split>
        );
      })}
    </>
  );
}
