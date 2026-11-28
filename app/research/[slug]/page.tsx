import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink, Facts, Measure, PageHeader, Prose, Section, Tags } from "@/components/ui";
import { getResearch, research } from "@/content/research";
import { formatDate } from "@/lib/format";

/* PLACEHOLDER — stage 2 (research) owns and replaces this file. */

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return research.map((e) => ({ slug: e.meta.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  return entry ? { title: entry.meta.title, description: entry.meta.summary } : {};
}

export default async function ResearchPage({ params }: Params) {
  const entry = getResearch((await params).slug);
  if (!entry) notFound();
  const { meta, Body } = entry;

  return (
    <>
      <PageHeader margin={<BackLink href="/research/">Research</BackLink>} title={meta.title}>
        <p>{meta.abstract}</p>
      </PageHeader>
      <Section label="Facts" i={3}>
        <Measure>
          <Facts
            items={[
              { key: "Type", value: meta.type },
              { key: "Status", value: meta.status },
              { key: "Date", value: formatDate(meta.date) },
            ]}
          />
          <Tags items={meta.tags} className="mt-4" />
          {Body ? (
            <Prose long className="mt-12">
              <Body />
            </Prose>
          ) : null}
        </Measure>
      </Section>
    </>
  );
}
