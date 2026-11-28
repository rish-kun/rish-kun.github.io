import type { Metadata } from "next";
import { PageHeader, ResearchRow, RowList, Section } from "@/components/ui";
import { research, researchEmpty, researchIntro } from "@/content/research";

/* PLACEHOLDER (lead): a plain list so links work. Stage 2 (research) replaces this page. */

export const metadata: Metadata = {
  title: "Research",
  description: researchIntro,
  alternates: { canonical: "/research/" },
};

export default function ResearchPage() {
  return (
    <>
      <PageHeader title="Research" lede={researchIntro} />
      <Section id="entries" label="Entries" ja="目次">
        {research.length ? (
          <RowList>
            {research.map((e) => (
              <ResearchRow key={e.slug} entry={e} />
            ))}
          </RowList>
        ) : (
          <p className="text-ink-2">{researchEmpty}</p>
        )}
      </Section>
    </>
  );
}
