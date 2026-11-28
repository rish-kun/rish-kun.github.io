import type { Metadata } from "next";
import { pageMeta } from "@/components/projects/metadata";
import { notFound } from "next/navigation";
import { getResearchEntry, research, researchNeighbours } from "@/content/research";
import { getProject } from "@/content/projects";
import { Entry } from "@/components/research";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return research.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const entry = getResearchEntry((await params).slug);
  if (!entry) return {};
  const { title, abstract, slug, tags } = entry.meta;
  const url = `/research/${slug}/`;
  return { ...pageMeta({ title, description: abstract, path: url, type: "article" }), keywords: tags };
}

export default async function ResearchEntryPage({ params }: Params) {
  const entry = getResearchEntry((await params).slug);
  if (!entry) notFound();

  const project = entry.meta.project ? getProject(entry.meta.project) : undefined;
  const { newer, older } = researchNeighbours(entry.meta.slug);

  return (
    <Entry
      entry={entry}
      project={project ? { name: project.name, href: `/projects/${project.slug}/` } : undefined}
      newer={newer}
      older={older}
    />
  );
}
