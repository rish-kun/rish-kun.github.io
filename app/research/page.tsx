import { research } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader } from "@/components/ui";
import { ResearchIndex } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
  path: "/research/",
  image: "/research/og.png",
});

export default function Research() {
  return (
    // The atmosphere takes the hues of the two entries: the caching study (teal) and the harness notes (violet).
    <Page wide mesh={["teal", "violet"]}>
      <PageHeader icon="research" eyebrow="Research" title="Studies and working notes on the systems I’m building." />

      {/* The cards carry their own titles, so the list needs no heading of its own. */}
      <section aria-label="Entries">
        {research.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <ResearchIndex entries={research} />
        )}
      </section>
    </Page>
  );
}
