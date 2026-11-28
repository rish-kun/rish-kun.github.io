import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatResearchDate, getResearch, research, statusLabels, statusTone, typeLabels } from "@/content/research";
import { Facts, MoreLink, PageHeader, Section, Status, Tags } from "@/components/ui";

/* STAGE 1 PLACEHOLDER so links resolve. Stage 2 (R) replaces this file and writes the bodies. */

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return research.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const e = getResearch((await params).slug);
  return e ? { title: e.title, description: e.abstract } : {};
}

export default async function ResearchEntryPage({ params }: Params) {
  const e = getResearch((await params).slug);
  if (!e) notFound();
  return (
    <>
      <PageHeader label="Research" lead={e.title} lede={e.abstract}>
        <Facts
          items={[
            { label: "Type", value: typeLabels[e.type] },
            { label: "Status", value: <Status tone={statusTone[e.status]}>{statusLabels[e.status]}</Status> },
            { label: "Date", value: formatResearchDate(e.date) },
          ]}
        />
      </PageHeader>
      <Section flush>
        <div className="grid12">
          <div className="col-main">
            <Tags items={e.tags} />
            <p style={{ marginTop: 24 }}>
              <MoreLink href="/research/">All research</MoreLink>
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
