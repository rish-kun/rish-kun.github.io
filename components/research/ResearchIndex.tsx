"use client";

import { useMemo, useState } from "react";
// Direct file imports: this is a client component, and the ui barrel would pull in more than it uses.
import { Row, Rows } from "@/components/ui/Row";
import { SmartLink } from "@/components/ui/SmartLink";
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
}

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

function Entry({ entry }: { entry: IndexEntry }) {
  return (
    <Row
      href={entry.href}
      title={entry.title}
      summary={entry.abstract}
      meta={
        <>
          <Kind>{typeLabel[entry.type]}</Kind>
          <span className="when">{entry.when}</span>
          <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
        </>
      }
    >
      <div className="rs-row-foot">
        <Tags items={entry.tags} label="Topics" />
        {entry.project && (
          <span className="rs-rel raise">
            Project: <SmartLink href={entry.project.href}>{entry.project.name}</SmartLink>
          </span>
        )}
      </div>
    </Row>
  );
}

/**
 * The list of entries. One or two render as plain rows. From six entries a
 * type filter appears, and as soon as entries span more than one year they
 * are grouped under year headings. Without JavaScript everything is listed.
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
              <h3 id={`year-${year}`}>{year}</h3>
              <span className="rs-count">
                {list.length} {list.length === 1 ? "entry" : "entries"}
              </span>
            </div>
            <Rows label={`Research entries from ${year}`}>
              {list.map((e) => (
                <Entry key={e.slug} entry={e} />
              ))}
            </Rows>
          </section>
        ))
      ) : (
        <Rows label="Research entries">
          {shown.map((e) => (
            <Entry key={e.slug} entry={e} />
          ))}
        </Rows>
      )}
    </>
  );
}
