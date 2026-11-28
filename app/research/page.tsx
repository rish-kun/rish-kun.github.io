import { getProject, projectHref } from "@/content/projects";
import {
  formatEntryDate,
  research,
  researchHref,
  statusLabel,
  typeLabel,
  type ResearchStatus,
  type ResearchType,
} from "@/content/research";
import { statusMeaning, typeMeaning } from "@/content/research/labels";
import { pageMetadata } from "@/lib/metadata";
import { Kind, Page, PageHeader, SectionHeader, StatusBadge } from "@/components/ui";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";
import { statusTone } from "@/components/research/status";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, the numbers, and where each number comes from.",
  path: "/research/",
});

export default function Research() {
  const entries: IndexEntry[] = research.map((e) => {
    const project = e.project ? getProject(e.project) : undefined;
    return {
      slug: e.slug,
      href: researchHref(e.slug),
      title: e.title,
      abstract: e.abstract,
      type: e.type,
      status: e.status,
      year: e.year,
      when: formatEntryDate(e),
      tags: e.tags,
      project: project ? { name: project.name, href: projectHref(project.slug) } : undefined,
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
        title="Studies and working notes on the systems I’m building."
        lede="I write up how I evaluate what I build: the method, the numbers, where each number comes from, and how finished the work is."
      />

      <section aria-labelledby="entries">
        <SectionHeader id="entries" title="Entries" />
        {entries.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <ResearchIndex entries={entries} />
        )}
      </section>

      <details className="rs-key">
        <summary>What the type and status labels mean</summary>
        <p>
          Every entry carries a type and a status. A result that says no is published like any other. Numbers with a
          dotted underline open their source, and every entry ends with its notes and sources.
        </p>
        <div className="rs-legend">
          <h3>Type</h3>
          <dl>
            {(Object.keys(typeLabel) as ResearchType[]).map((t) => (
              <div key={t}>
                <dt>
                  <Kind>{typeLabel[t]}</Kind>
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
