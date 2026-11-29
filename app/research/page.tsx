import { research, typeLabel, type ResearchEntry, type ResearchType } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { ResearchCard, ResearchCardGrid } from "@/components/blueprint/ResearchCard";
import { Sheet } from "@/components/blueprint/Sheet";
import { ResearchShelfCover } from "@/components/kit/covers/ResearchCovers";
import { Page, PageHeader } from "@/components/ui";
import { ResearchFilter } from "@/components/research/ResearchFilter";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
  path: "/research/",
});

/** The type filter appears once there are this many entries. Below that it would be noise. */
const FILTER_FROM = 6;

/**
 * The index: the shelf (one sheet per entry), then the entries as cards.
 * Entries are grouped under year headings as soon as they span more than
 * one year, and from six entries a one-row type filter appears. Until
 * then the page ships no script of its own.
 */
export default function Research() {
  const types = new Map<ResearchType, number>();
  for (const e of research) types.set(e.type, (types.get(e.type) ?? 0) + 1);
  const filter = research.length >= FILTER_FROM && types.size > 1;

  const years = new Map<number, ResearchEntry[]>();
  for (const e of research) years.set(e.year, [...(years.get(e.year) ?? []), e]);
  const grouped = years.size > 1;

  // With a filter each card carries its type, so the filter can hide the rest without re-rendering them.
  const cards = (entries: ResearchEntry[], label: string, as: "h2" | "h3") =>
    filter ? (
      <ul className="kit-cards bp-rcards" aria-label={label}>
        {entries.map((e) => (
          <li key={e.slug} data-type={e.type}>
            <ResearchCard entry={e} as={as} />
          </li>
        ))}
      </ul>
    ) : (
      <ResearchCardGrid entries={entries} label={label} as={as} />
    );

  const list = grouped
    ? [...years].map(([year, entries]) => (
        <section key={year} className="rs-year" aria-labelledby={`year-${year}`}>
          <h2 id={`year-${year}`}>
            {year}
            <span className="rs-count">
              {entries.length} {entries.length === 1 ? "entry" : "entries"}
            </span>
          </h2>
          {cards(entries, `Research entries from ${year}`, "h3")}
        </section>
      ))
    : cards(research, "Research entries", "h2");

  return (
    <Page wide>
      <PageHeader icon="research" eyebrow="Research" title="Studies and working notes on the systems I’m building." />

      {research.length === 0 ? (
        <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
      ) : (
        <>
          <Sheet plain className="rs-shelf">
            <ResearchShelfCover />
          </Sheet>
          <section className="rs-entries" aria-label="Entries">
            {filter ? (
              <ResearchFilter
                total={research.length}
                types={[...types].map(([type, count]) => ({ type, label: typeLabel[type], count }))}
              >
                {list}
              </ResearchFilter>
            ) : (
              list
            )}
          </section>
        </>
      )}
    </Page>
  );
}
