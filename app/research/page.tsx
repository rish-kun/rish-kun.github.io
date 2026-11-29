import { research, statusLabel, typeLabel } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader } from "@/components/ui";
import { ResearchIndex } from "@/components/research/ResearchIndex";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, and the numbers.",
  path: "/research/",
});

export default function Research() {
  const types = [...new Set(research.map((e) => e.type))];
  const statuses = [...new Set(research.map((e) => e.status))];
  const tally = <T extends string>(keys: T[], pick: (k: T) => number, label: Record<T, string>) =>
    keys.map((k) => `${label[k]} ${pick(k)}`).join(", ");

  return (
    // The atmosphere takes the hues of the two entries: the caching study (teal) and the harness notes (violet).
    <Page
      mesh={["teal", "violet"]}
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
