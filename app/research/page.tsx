import { research, statusLabel, typeLabel } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader, SectionHeader } from "@/components/ui";
import { EntryCard } from "@/components/research/EntryCard";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
  path: "/research/",
});

export default function Research() {
  // Under year headings (more than one year) a card's title sits one level lower.
  const grouped = new Set(research.map((e) => e.year)).size > 1;
  const entries: IndexEntry[] = research.map((e) => ({
    slug: e.slug,
    type: e.type,
    year: e.year,
    card: <EntryCard entry={e} as={grouped ? "h4" : "h3"} />,
  }));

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
        icon="research"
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
