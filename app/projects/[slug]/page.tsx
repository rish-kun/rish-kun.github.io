import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, DashList, FigureStrip, PageHeader, Section, StackLine } from "@/components/ui";
import { getProject, projects } from "@/content/projects";

/* PLACEHOLDER (lead): content only, so deep links work. Stage 2 (projects) replaces this page. */

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}/` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <b className="font-semibold text-ink">Projects</b> · {project.year}
            {project.visibility === "private" ? " · Private" : ""}
          </>
        }
        title={project.name}
        lede={project.summary}
      />
      <Section id="how" label="How it works">
        <DashList items={project.details} className="max-w-measure" />
        {project.figures?.length ? <FigureStrip figures={project.figures} className="mt-8" /> : null}
        <StackLine items={project.stack} className="mt-6" />
        {project.links.length ? (
          <ul role="list" className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {project.links.map((l) => (
              <li key={l.href}>
                <ArrowLink href={l.href} mark="↗">
                  {l.label}
                </ArrowLink>
              </li>
            ))}
          </ul>
        ) : null}
      </Section>
    </>
  );
}
