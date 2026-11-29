import { research } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader } from "@/components/ui";
import { ResearchCard } from "@/components/research/ResearchCard";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
  path: "/research/",
});

export default function Research() {
  // Entries from more than one year are grouped under year headings, so a card's title sits one level lower.
  const grouped = new Set(research.map((e) => e.year)).size > 1;
  const entries: IndexEntry[] = research.map((e) => ({
    slug: e.slug,
    type: e.type,
    year: e.year,
    card: <ResearchCard entry={e} as={grouped ? "h3" : "h2"} />,
  }));

  return (
    <Page wide hue="violet" hue2="teal">
      <PageHeader icon="research" eyebrow="Research" title="Studies and working notes on the systems I’m building." />

      <section id="entries" aria-label="Entries">
        {entries.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <ResearchIndex entries={entries} />
        )}
      </section>
    </Page>
  );
}
