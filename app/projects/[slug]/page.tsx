import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { MoreLink, PageHeader, Prose, Section } from "@/components/ui";

/* STAGE 1 PLACEHOLDER so links resolve. Stage 2 (P) replaces this file. */

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return (
    <>
      <PageHeader label={`Projects · ${p.year}`} lead={p.name} lede={p.summary} />
      <Section flush>
        <div className="grid12">
          <Prose className="col-main">
            <ol>
              {p.how.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              <MoreLink href="/projects/">All projects</MoreLink>
            </p>
          </Prose>
        </div>
      </Section>
    </>
  );
}
