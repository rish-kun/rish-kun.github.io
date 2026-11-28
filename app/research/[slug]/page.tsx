// PLACEHOLDER — stage 2 (R) replaces this file with the long-form article layout.
import type { Metadata } from "next";
import { formatResearchDate, getResearch, research, statusLabel, typeLabel } from "@/content/research";
import { Dateline, MetaLine, PageHeader, Section, Tags } from "@/components/ui";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return research.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = getResearch((await params).slug);
  return { title: r.title, description: r.abstract, alternates: { canonical: `/research/${r.slug}/` } };
}

export default async function ResearchEntryPage({ params }: Params) {
  const r = getResearch((await params).slug);
  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Research", href: "/research/" }, { label: typeLabel[r.type] }]}
        right={formatResearchDate(r.date)}
      />
      <PageHeader kicker={r.kicker} title={r.title} standfirst={<p>{r.abstract}</p>}>
        <MetaLine className="mt-5" items={[typeLabel[r.type], statusLabel[r.status], formatResearchDate(r.date)]} />
        <Tags items={r.tags} className="mt-1" />
      </PageHeader>
      <Section id="body" title="Text">
        <p className="standfirst text-ink-2">The full write-up is being typeset.</p>
      </Section>
    </>
  );
}
