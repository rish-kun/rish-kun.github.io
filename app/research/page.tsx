import { getProject, projectHref } from "@/content/projects";
import {
  research,
  researchHref,
  statusLabel,
  typeLabel,
  type ResearchStatus,
  type ResearchType,
} from "@/content/research";
import { statusMeaning, typeMeaning } from "@/content/research/labels";
import { researchNumbers } from "@/content/research/numbers";
import { pageMetadata } from "@/lib/metadata";
import { monthLabel } from "@/lib/timeline";
import { Page, PageHeader, SectionHeader, StatusBadge } from "@/components/ui";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";
import { statusTone } from "@/components/research/status";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, the numbers, and where each number comes from.",
  path: "/research/",
});

/** How many of an entry's numbers the index prints. The rest are on the entry and in ⌘K. */
const LEAD_NUMBERS = 3;

export default function Research() {
  const entries: IndexEntry[] = research.map((e) => {
    const project = e.project ? getProject(e.project) : undefined;
    // A month only when meta.ts carries a real date; otherwise the year.
    const month = e.date?.slice(0, 7);
    return {
      slug: e.slug,
      href: researchHref(e.slug),
      title: e.title,
      abstract: e.abstract,
      type: e.type,
      status: e.status,
      year: e.year,
      when: month ? month.replace("-", ".") : String(e.year),
      whenLabel: month ? monthLabel(month, true) : String(e.year),
      tags: e.tags,
      project: project ? { name: project.name, href: projectHref(project.slug) } : undefined,
      numbers: (researchNumbers[e.slug] ?? [])
        .slice(0, LEAD_NUMBERS)
        .map(({ value, label, source }) => ({ value, label, source })),
    };
  });

  const types = [...new Set(research.map((e) => e.type))];
  const statuses = [...new Set(research.map((e) => e.status))];
  const tally = <T extends string>(keys: T[], pick: (k: T) => number, label: Record<T, string>) =>
    keys.map((k) => `${label[k]} ${pick(k)}`).join(", ");

  return (
    <Page
      facts={
        research.length
          ? {
              title: "Index",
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
        eyebrow="Research"
        title="I write up how I evaluate the systems I’m building."
        lede="Studies and working notes: the method, the numbers, where each number comes from, and how finished the work is."
      />

      <section aria-labelledby="entries">
        <SectionHeader id="entries" title="Entries" />
        {entries.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <ResearchIndex entries={entries} />
        )}
      </section>

      <details className="rs-legend">
        <summary>What the type and status labels mean</summary>
        <div className="rs-legend-in">
          <p>
            Every entry carries a type and a status. A result that says no is published like any other. Numbers with a
            dotted underline show their source in the bar at the bottom, and every entry ends with its notes and
            sources.
          </p>
          <h3>Type</h3>
          <dl>
            {(Object.keys(typeLabel) as ResearchType[]).map((t) => (
              <div key={t}>
                <dt>
                  <span className="rs-kind">
                    <span aria-hidden="true">~</span> {typeLabel[t].toLowerCase()}
                  </span>
                </dt>
                <dd>{typeMeaning[t]}</dd>
              </div>
            ))}
          </dl>
          <h3>Status</h3>
          <dl>
            {(Object.keys(statusLabel) as ResearchStatus[]).map((s) => (
              <div key={s}>
                <dt>
                  <StatusBadge tone={statusTone[s]}>{statusLabel[s]}</StatusBadge>
                </dt>
                <dd>{statusMeaning[s]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>
    </Page>
  );
}
