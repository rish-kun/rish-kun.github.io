import type { Metadata } from "next";
import { research } from "@/content/research";
import { Empty, PageHeader, Rows, Section } from "@/components/ui";
import { ResearchRow } from "@/components/rows";

/* STAGE 1 PLACEHOLDER. Stage 2 (R) replaces this file with the designed index. */

export const metadata: Metadata = {
  title: "Research",
  description: "Studies and working notes on systems and evals.",
};

export default function ResearchPage() {
  return (
    <>
      <PageHeader label="Research" lead="Things I measured," rest="and things I’m still working out." />
      <Section flush>
        {research.length === 0 ? (
          <Empty>Nothing published yet. Write-ups on systems and evals will appear here.</Empty>
        ) : (
          <Rows>
            {research.map((entry) => (
              <ResearchRow key={entry.slug} entry={entry} />
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
