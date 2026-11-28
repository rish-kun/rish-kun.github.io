import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { CHAPTER, projectNo, researchNo, researchSections } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import { MarginNote, Page, PageHeader, Spread, TextLink } from "@/components/ui";
import { Legend } from "@/components/research/Legend";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, the numbers, and where each number comes from.",
  path: "/research/",
});

/*
 * The opener of the Research chapter. The chapter's contents are the entries
 * themselves (2.1, 2.2 …), so this page has no numbered sections of its
 * own: an H2 here must not carry a section id, or it would take an entry's
 * address.
 */
export default function Research() {
  const entries: IndexEntry[] = research.map((e) => {
    const project = e.project ? getProject(e.project) : undefined;
    const own = new Set((e.sections ?? []).map((s) => s.id));
    return {
      slug: e.slug,
      no: researchNo(e.slug),
      href: researchHref(e.slug),
      title: e.title,
      abstract: e.abstract,
      type: e.type,
      status: e.status,
      year: e.year,
      when: formatEntryDate(e),
      tags: e.tags,
      // The body's own sections; Notes and Sources close every entry and are left out of the list.
      sections: researchSections(e.slug).filter((s) => own.has(s.id)),
      project: project
        ? { no: projectNo(project.slug), name: project.name, href: projectHref(project.slug) }
        : undefined,
    };
  });

  const types = [...new Set(research.map((e) => e.type))];
  const statuses = [...new Set(research.map((e) => e.status))];
  const tally = <T extends string>(keys: T[], pick: (k: T) => number, label: Record<T, string>) =>
    keys.map((k) => `${label[k]} ${pick(k)}`).join(", ");

  const legendNote = "Every entry carries a type and a status. A result that says no is published like any other.";

  return (
    <Page
      facts={
        research.length
          ? {
              title: `Chapter ${CHAPTER.research.no}`,
              items: [
                { label: "Entries", value: String(research.length) },
                {
                  label: "By type",
                  value: tally(types, (t) => research.filter((e) => e.type === t).length, typeLabel),
                },
                {
                  label: "By status",
                  value: tally(statuses, (s) => research.filter((e) => e.status === s).length, statusLabel),
                },
              ],
            }
          : undefined
      }
    >
      <PageHeader
        opener
        eyebrow="Research"
        title="I write up how I evaluate the systems I’m building."
        lede="Each entry gives the method, the numbers, where each number comes from, and how finished the work is."
      />

      {entries.length === 0 ? (
        <div className="rs-index">
          <p className="empty">
            Nothing published yet. Studies and working notes will be listed here. Until then, the work itself is in{" "}
            <TextLink href="/projects/">Projects</TextLink>.
          </p>
        </div>
      ) : (
        <div className="rs-index">
          <Spread
            margin={
              <MarginNote kind="spec" label="How to read an entry" className="mn-wide-only">
                <p>{legendNote}</p>
                <Legend types={types} statuses={statuses} />
              </MarginNote>
            }
          >
            <ResearchIndex entries={entries} />
          </Spread>

          <details className="rs-how only-narrow">
            <summary>What the type and status labels mean</summary>
            <p>{legendNote}</p>
            <Legend types={types} statuses={statuses} />
          </details>
        </div>
      )}
    </Page>
  );
}
