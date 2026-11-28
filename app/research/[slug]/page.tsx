import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, MetaLine, PageHeader, Section, StatusDot, TagLine } from "@/components/ui";
import {
  getResearch,
  research,
  researchDate,
  researchNo,
  researchStatusLabel,
  researchTypeLabel,
} from "@/content/research";

/* PLACEHOLDER (lead): metadata only, so deep links work. Stage 2 (research) replaces this page. */

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => research.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  if (!entry) return {};
  return {
    title: entry.title,
    description: entry.abstract,
    alternates: { canonical: `/research/${entry.slug}/` },
  };
}

export default async function ResearchEntryPage({ params }: Props) {
  const entry = getResearch((await params).slug);
  if (!entry) notFound();
  const status = researchStatusLabel[entry.status];
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <b className="font-semibold text-ink">Research</b> · {researchNo(entry.number)} ·{" "}
            {researchDate(entry.date)}
          </>
        }
        title={entry.title}
        lede={entry.abstract}
      >
        <MetaLine className="mt-6">
          <span>{researchTypeLabel[entry.type]}</span>
          <StatusDot label={status.label} settled={status.settled} />
          <TagLine tags={entry.tags} />
        </MetaLine>
      </PageHeader>
      <Section id="body" label="Notes">
        <p className="max-w-measure text-ink-2">The full write-up is being prepared.</p>
        <ArrowLink href="/research/" className="mt-4">
          Research index
        </ArrowLink>
      </Section>
    </>
  );
}
