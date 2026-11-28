"use client";

import { useMemo, useState } from "react";
// Direct file imports: this is a client component, and the ui barrel would pull in more than it uses.
import { Fact } from "@/components/ui/Fact";
import { SmartLink } from "@/components/ui/SmartLink";
import { StatusBadge, Tags } from "@/components/ui/Tag";
import { statusLabel, typeLabel, type ResearchStatus, type ResearchType } from "@/content/research/schema";
import { statusTone } from "./status";

export interface IndexNumber {
  value: string;
  label: string;
  source: string;
}

export interface IndexEntry {
  slug: string;
  href: string;
  title: string;
  abstract: string;
  type: ResearchType;
  status: ResearchStatus;
  year: number;
  /** The gutter tag: "2026", or "2026.11" when the entry has a real date. */
  when: string;
  /** The tag as it is spoken: "2026", "Nov 2026". */
  whenLabel: string;
  tags: string[];
  project?: { name: string; href: string };
  /** The entry's lead numbers, each with its source. */
  numbers: IndexNumber[];
}

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

/** Still being worked on: these get the lit node, as on Home and the changelog. */
const RUNNING: ResearchStatus[] = ["in-progress", "working-notes"];

/** One source line: sections of the same file are listed after it once. */
function sourceLine(numbers: IndexNumber[]): string {
  const out: string[] = [];
  const files = new Map<string, number>();
  for (const src of new Set(numbers.map((n) => n.source))) {
    const cut = src.indexOf(", “");
    const file = cut > 0 ? src.slice(0, cut) : null;
    if (file && files.has(file)) out[files.get(file)!] += src.slice(cut);
    else {
      if (file) files.set(file, out.length);
      out.push(src);
    }
  }
  return out.join("; ");
}

/** `nested` when the entry sits under a year heading, so its title is one level down. */
function Entry({ entry, nested }: { entry: IndexEntry; nested?: boolean }) {
  const Title = nested ? "h4" : "h3";
  return (
    <li className="cl-e" data-kind="research" data-state={RUNNING.includes(entry.status) ? "now" : "shipped"}>
      <div className="cl-when">
        <span className="cl-tag" aria-label={entry.whenLabel}>
          {entry.when}
        </span>
        <span className="cl-kind">
          <i aria-hidden="true">~</i> {typeLabel[entry.type].toLowerCase()}
        </span>
      </div>
      <span className="cl-node" aria-hidden="true" />
      <div className="cl-body">
        <p className="cl-badges">
          <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
        </p>
        <Title className="rs-t">
          <SmartLink href={entry.href}>{entry.title}</SmartLink>
        </Title>
        <p className="rs-abs">{entry.abstract}</p>
        {entry.numbers.length > 0 && (
          <dl className="cl-stats">
            {entry.numbers.map((n) => (
              <div key={n.value}>
                <dt>
                  <Fact source={n.source}>{n.value}</Fact>
                </dt>
                <dd>{n.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="rs-row-foot">
          <Tags items={entry.tags} label="Topics" />
          {entry.project && (
            <span className="rs-rel">
              project <SmartLink href={entry.project.href}>{entry.project.name}</SmartLink>
            </span>
          )}
        </div>
        {entry.numbers.length > 0 && (
          <p className="cl-src">
            <span>src</span> {sourceLine(entry.numbers)}
          </p>
        )}
      </div>
    </li>
  );
}

/**
 * The list of entries, on the same rail as the changelog: year and type in
 * the gutter, a node, then status, title, abstract, lead numbers and their
 * source. One or two entries render as they are. From six entries a type
 * filter appears, and as soon as entries span more than one year they are
 * grouped under year headings. Without JavaScript everything is listed.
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
        <div className="rs-filter">
          <div className="seg" role="group" aria-label="Filter entries by type">
            <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")}>
              All <span>{entries.length}</span>
            </button>
            {types.map(([t, n]) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
                {typeLabel[t]} <span>{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {showFilter ? `Showing ${shown.length} of ${entries.length} entries.` : ""}
      </p>

      {/* data-filter="all" is the state in which the shared sheet trims the ends of the rail. */}
      <div className="cl rs-idx" data-filter="all">
        {grouped ? (
          years.map(([year, list]) => (
            <section key={year} className="cl-g" aria-labelledby={`year-${year}`}>
              <div className="cl-gh">
                <h3 id={`year-${year}`}>{year}</h3>
                <p>
                  {list.length} {list.length === 1 ? "entry" : "entries"}
                </p>
              </div>
              <ol aria-label={`Research entries from ${year}`}>
                {list.map((e) => (
                  <Entry key={e.slug} entry={e} nested />
                ))}
              </ol>
            </section>
          ))
        ) : (
          <ol aria-label="Research entries">
            {shown.map((e) => (
              <Entry key={e.slug} entry={e} />
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
