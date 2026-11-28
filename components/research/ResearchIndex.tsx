"use client";

import { useMemo, useState } from "react";
// Direct file imports: this is a client component, and the ui barrel would pull in more than it uses.
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusBadge, Tags } from "@/components/ui/Tag";
import { statusLabel, typeLabel, type ResearchStatus, type ResearchType } from "@/content/research/schema";
import { statusTone } from "./status";

export interface IndexEntry {
  slug: string;
  /** The entry's address in the handbook: "2.1". */
  no?: string;
  href: string;
  title: string;
  abstract: string;
  type: ResearchType;
  status: ResearchStatus;
  year: number;
  /** "2026", or a full date when the entry has a real one. */
  when: string;
  tags: string[];
  /** The entry's numbered sections, from its meta.ts. */
  sections: { no: string; id: string; title: string }[];
  project?: { no?: string; name: string; href: string };
}

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

/** One entry, set like a record in a report series: address, title, abstract, then what is inside. */
function Entry({ entry, contents }: { entry: IndexEntry; contents: boolean }) {
  return (
    <article className="entry entry-paper rs-entry">
      <p className="entry-meta">
        <span>{typeLabel[entry.type]}</span>
        <span>{entry.when}</span>
        <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
      </p>
      <h3>
        {entry.no && <span className="no">{entry.no}</span>}
        <SmartLink href={entry.href}>{entry.title}</SmartLink>
      </h3>
      <p className="entry-sum">{entry.abstract}</p>

      <dl className="rs-rec">
        {contents && entry.sections.length > 0 && (
          <div className="rs-rec-secs">
            <dt>Sections</dt>
            <dd>
              <ol className="rs-secs">
                {entry.sections.map((s) => (
                  <li key={s.id}>
                    <SmartLink href={`${entry.href}#${s.id}`}>
                      <span className="num">{s.no}</span> {s.title}
                    </SmartLink>
                  </li>
                ))}
              </ol>
            </dd>
          </div>
        )}
        {entry.project && (
          <div>
            <dt>Project</dt>
            <dd>
              <SmartLink href={entry.project.href} className="rs-x">
                {entry.project.no && <span className="num">{entry.project.no}</span>}{" "}
                <span className="rs-t">{entry.project.name}</span>
              </SmartLink>
            </dd>
          </div>
        )}
        {entry.tags.length > 0 && (
          <div>
            <dt>Topics</dt>
            <dd>
              <Tags items={entry.tags} label="Topics" />
            </dd>
          </div>
        )}
      </dl>

      <div className="entry-foot">
        <SmartLink href={entry.href} className="read" aria-label={`Read ${[entry.no, entry.title].filter(Boolean).join(", ")}`}>
          Read {entry.no}{" "}
          <span className="arr" aria-hidden="true">
            →
          </span>
        </SmartLink>
      </div>
    </article>
  );
}

/**
 * The chapter's entries. One or two are set in full, each with its list of
 * sections. From six entries a type filter appears and the section lists
 * step aside, and as soon as entries span more than one year they are
 * grouped under year headings. Without JavaScript everything is listed.
 */
export function ResearchIndex({ entries }: { entries: IndexEntry[] }) {
  const [type, setType] = useState<ResearchType | "all">("all");

  const types = useMemo(() => {
    const seen = new Map<ResearchType, number>();
    for (const e of entries) seen.set(e.type, (seen.get(e.type) ?? 0) + 1);
    return [...seen];
  }, [entries]);

  const long = entries.length >= FILTER_FROM;
  const showFilter = long && types.length > 1;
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
          <section key={year} className="rs-group" aria-labelledby={`year-${year}`}>
            <h2 className="lab rs-year" id={`year-${year}`}>
              <span className="num">{year}</span>
              <span>
                {list.length} {list.length === 1 ? "entry" : "entries"}
              </span>
            </h2>
            <div className="entries">
              {list.map((e) => (
                <Entry key={e.slug} entry={e} contents={!long} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <section className="rs-group" aria-labelledby="entries">
          <h2 className="lab" id="entries">
            In this chapter
          </h2>
          <div className="entries">
            {shown.map((e) => (
              <Entry key={e.slug} entry={e} contents={!long} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
