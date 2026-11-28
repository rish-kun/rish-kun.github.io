"use client";

import { useState } from "react";
import { Evidence, Measure, Row, Rows, Section, StatusDot, Wide } from "@/components/ui";
import type { ResearchMeta, ResearchType } from "@/content/research/types";
import { cn, yearOf } from "@/lib/format";

/** Growth rules. The index changes shape only when the list is long enough to need it. */
const GROUP_BY_YEAR_FROM = 7; // entries
const FILTER_NEEDS = { types: 2, entriesEach: 2 }; // two types with two entries each

const plural: Record<ResearchType, string> = {
  Study: "Studies",
  Paper: "Papers",
  Notes: "Notes",
  Experiment: "Experiments",
};

function EntryRows({ entries }: { entries: ResearchMeta[] }) {
  return (
    <Rows>
      {entries.map((meta) => (
        <Row
          key={meta.slug}
          href={`/research/${meta.slug}/`}
          title={meta.title}
          desc={meta.summary}
          meta={
            <>
              <StatusDot filled={meta.hasResults} />
              {meta.type} · {meta.status} · {yearOf(meta.date)}
            </>
          }
          aside={<Evidence {...meta.evidence} />}
        />
      ))}
    </Rows>
  );
}

/**
 * The list under the Research header.
 *   0 entries   one sentence in the row position
 *   1–6         a flat list
 *   7+          grouped by year, the year in the margin
 *   filter      plain text toggles, once two types have two entries each
 */
export function ResearchIndex({ entries }: { entries: ResearchMeta[] }) {
  const [type, setType] = useState<ResearchType | null>(null);

  if (entries.length === 0) {
    return (
      <Section label="Entries" i={3}>
        <Measure>
          <p className="border-y border-rule py-3 text-pretty text-ink-2">
            <span className="text-ink">Nothing published yet.</span> Studies and working notes on systems and evals
            will live here once written.
          </p>
        </Measure>
      </Section>
    );
  }

  const counts = new Map<ResearchType, number>();
  for (const e of entries) counts.set(e.type, (counts.get(e.type) ?? 0) + 1);
  const types = [...counts.keys()];
  const showFilter = types.filter((t) => counts.get(t)! >= FILTER_NEEDS.entriesEach).length >= FILTER_NEEDS.types;
  const grouped = entries.length >= GROUP_BY_YEAR_FROM;

  const shown = type ? entries.filter((e) => e.type === type) : entries;
  const count = type ? `${shown.length} of ${entries.length}` : `${entries.length} so far`;

  const filter = showFilter ? (
    <div role="group" aria-label="Filter by type" className="mono flex flex-wrap gap-x-5">
      {[null, ...types].map((t) => {
        const on = type === t;
        return (
          <button
            key={t ?? "all"}
            type="button"
            aria-pressed={on}
            onClick={() => setType(t)}
            className={cn(
              "cursor-pointer py-1.5 transition-colors duration-150 ease-site hover:text-ink",
              on ? "text-ink" : "text-ink-3",
            )}
          >
            <span className={cn("border-b pb-0.5", on ? "border-ink" : "border-transparent")}>
              {t ? plural[t] : "All"}
            </span>{" "}
            <span className="text-ink-3">{t ? counts.get(t) : entries.length}</span>
          </button>
        );
      })}
    </div>
  ) : null;

  const live = (
    <span aria-live="polite" aria-atomic="true">
      {count}
    </span>
  );

  if (!grouped) {
    return (
      <Section label="Entries" sub={live} i={3}>
        <Wide>
          {filter ? <div className="mb-3">{filter}</div> : null}
          <EntryRows entries={shown} />
        </Wide>
      </Section>
    );
  }

  const years = [...new Set(shown.map((e) => yearOf(e.date)))];
  return (
    <>
      {filter ? (
        <Section label="Entries" sub={live} i={3}>
          <Measure>{filter}</Measure>
        </Section>
      ) : null}
      {years.map((year, n) => {
        const inYear = shown.filter((e) => yearOf(e.date) === year);
        return (
          <Section
            key={year}
            label={year}
            sub={`${inYear.length} ${inYear.length === 1 ? "entry" : "entries"}`}
            i={n === 0 && !filter ? 3 : undefined}
            className={filter || n > 0 ? "!pt-8 lg:!pt-12" : undefined}
          >
            <Wide>
              <EntryRows entries={inYear} />
            </Wide>
          </Section>
        );
      })}
    </>
  );
}
