import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader, SectionHeader } from "@/components/ui";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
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
      hue="violet"
      hue2="teal"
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
      />

      <section aria-labelledby="entries">
        <SectionHeader id="entries" title="Entries" />
        {entries.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <ResearchIndex entries={entries} />
        )}
      </section>

    </Page>
  );
}
