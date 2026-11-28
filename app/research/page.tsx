import type { Metadata } from "next";
import { pageMeta } from "@/components/projects/metadata";
import { research, researchByYear, researchTypes } from "@/content/research";
import { PageHeader, Section } from "@/components/ui";
import { ResearchIndex } from "@/components/research";

const description =
  "Studies and working notes on systems and evals. Each entry states its type and how finished it is, and none claims a result it hasn’t measured.";

export const metadata: Metadata = pageMeta({ title: "Research", description, path: "/research/" });

export default function ResearchPage() {
  return (
    <>
      <PageHeader
        label="Research"
        lead="What I’m measuring,"
        rest="and what I’m still working out."
        lede="Studies and working notes on systems and evals. Each entry states its type and how finished it is, and none claims a result it hasn’t measured."
      />
      <Section flush>
        <ResearchIndex entries={research} groups={researchByYear()} types={researchTypes()} />
      </Section>
    </>
  );
}
