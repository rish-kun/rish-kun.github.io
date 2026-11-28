import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { pageMetadata } from "@/lib/metadata";
import { researchSections } from "@/lib/sections/research";
import {
  ExBody,
  Exhibit,
  Fields,
  Kind,
  PageHeader,
  Pager,
  Split,
  StatusBadge,
  TextLink,
  TocMobile,
  type FieldItem,
} from "@/components/ui";
import { EndMatter, statusTone } from "@/components/research";
import { LandOnLit } from "@/components/research/LandOnLit";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts; the rows themselves are content/research/<slug>/body.tsx.
 */

/** A static export cannot have a dynamic route with no pages, so an empty index still emits one path that 404s. */
const PLACEHOLDER = "no-entries";

export const dynamicParams = false;

export function generateStaticParams() {
  return research.length ? research.map((e) => ({ slug: e.slug })) : [{ slug: PLACEHOLDER }];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  if (!entry) return {};
  return pageMetadata({ title: entry.title, description: entry.abstract, path: researchHref(entry.slug) });
}

export default async function ResearchEntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = getResearch(slug);
  if (!entry) notFound();
  const body = bodies[entry.slug];
  if (!body) throw new Error(`research/${entry.slug}: no body registered in content/research/bodies.tsx`);
  const { Body, notes, sources, sourcesNote, properties = [], card, intro, jump = [] } = body;

  const project = entry.project ? getProject(entry.project) : undefined;
  const at = research.findIndex((e) => e.slug === entry.slug);
  const newer = research[at - 1];
  const older = research[at + 1];

  // The same list the sidebar shows under this entry.
  const toc = researchSections()[researchHref(entry.slug)] ?? [];

  const jumps = jump.map((id) => {
    const section = entry.sections?.find((s) => s.id === id);
    if (!section) throw new Error(`research/${entry.slug}: jump link "${id}" is not a section in meta.ts`);
    return section;
  });

  // The card beside the title: what the entry is about and what it rests on.
  const hasProject = properties.some((p) => p.label === "Project");
  const facts: FieldItem[] = [
    ...(entry.updated
      ? [{ name: "updated", value: formatEntryDate({ year: entry.year, date: entry.updated }) }]
      : []),
    ...(project && !hasProject
      ? [{ name: "project", value: <TextLink href={projectHref(project.slug)}>{project.name}</TextLink> }]
      : []),
    ...properties.map((p) => ({ name: p.label.toLowerCase(), value: p.value })),
    { name: "topics", value: entry.tags.join(", ") },
  ];

  return (
    <>
      <Split
        as="header"
        paneLabel="this entry"
        pane={
          <Exhibit title="entry" note={statusLabel[entry.status].toLowerCase()} source={card?.source} footnote={card?.footnote}>
            <ExBody>
              <Fields kind="prose" label="About this entry" items={facts} />
            </ExBody>
          </Exhibit>
        }
      >
        <div className="rs-head">
          <PageHeader
            eyebrow={
              <>
                <Kind>{typeLabel[entry.type]}</Kind>
                <span className="when">{formatEntryDate(entry)}</span>
                <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
              </>
            }
            title={entry.title}
            lede={entry.abstract}
          >
            {jumps.length > 0 && (
              <p className="rs-jump">
                <span>Jump to</span>
                {jumps.map((s) => (
                  <a key={s.id} className="lnk" href={`#${s.id}`}>
                    {s.title}
                  </a>
                ))}
              </p>
            )}
            {intro}
          </PageHeader>
        </div>
        <TocMobile items={toc} />
      </Split>

      <Body />

      <EndMatter
        notes={notes}
        sources={sources}
        sourcesNote={sourcesNote}
        tail={
          <>
            <div className="rs-foot">
              {entry.links.map((l) => (
                <TextLink key={l.href} href={l.href}>
                  {l.label}
                </TextLink>
              ))}
              {project && <TextLink href={projectHref(project.slug)}>Project: {project.name}</TextLink>}
              <TextLink href="/research/">All research</TextLink>
            </div>
            <Pager
              prev={
                newer
                  ? { href: researchHref(newer.slug), title: newer.title }
                  : { href: "/research/", title: "Research index", label: "Back" }
              }
              next={older ? { href: researchHref(older.slug), title: older.title } : undefined}
            />
          </>
        }
      />

      <LandOnLit />
    </>
  );
}
