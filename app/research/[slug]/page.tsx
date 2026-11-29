import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { pageMetadata } from "@/lib/metadata";
import { hueClass, lookOfResearch, statusLook, typeHue } from "@/lib/kit/looks";
import { Sheet } from "@/components/blueprint/Sheet";
import { Chip } from "@/components/kit/Chip";
import { ProjectCard } from "@/components/kit/ProjectCard";
import { ResearchCover } from "@/components/kit/covers/ResearchCovers";
import { Page, PageHeader, Pager, Properties, SectionHeader, Tags, TextLink, type TocItem } from "@/components/ui";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts; the text itself is content/research/<slug>/body.tsx. The entry
 * leads with its figure on a sheet, as Fig. 1: its cover drawing, or the
 * fuller diagram of the same thing when its body has one.
 */

/** A static export cannot have a dynamic route with no pages, so an empty index still emits one path that 404s. */
const PLACEHOLDER = "no-entries";

const RELATED = { id: "project", title: "Related project" };

export const dynamicParams = false;

export function generateStaticParams() {
  return research.length ? research.map((e) => ({ slug: e.slug })) : [{ slug: PLACEHOLDER }];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  if (!entry) return {};
  const path = researchHref(entry.slug);
  return pageMetadata({ title: entry.title, description: entry.abstract, path, type: "article", image: `${path}og.png` });
}

export default async function ResearchEntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = getResearch(slug);
  if (!entry) notFound();
  const body = bodies[entry.slug];
  if (!body) throw new Error(`research/${entry.slug}: no body registered in content/research/bodies.tsx`);
  const { Body, properties, lead } = body;

  const look = lookOfResearch(entry.slug);
  const status = statusLook[entry.status];
  const project = entry.project ? getProject(entry.project) : undefined;
  const at = research.findIndex((e) => e.slug === entry.slug);
  const newer = research[at - 1];
  const older = research[at + 1];

  const jump = (entry.jump ?? [])
    .map((id) => entry.sections?.find((s) => s.id === id))
    .filter((s) => !!s);

  const toc: TocItem[] = [
    ...(entry.sections ?? []),
    { id: "notes", title: "Notes" },
    { id: "sources", title: "Sources" },
    ...(project ? [RELATED] : []),
  ];

  return (
    <Page toc={toc}>
      {/* The hue class puts the entry's palette on --k1…--k3 for every chart and diagram below. */}
      <div className={`rs-entry ${hueClass(look.hue)}`}>
        <div className="rs-head">
          <PageHeader
            icon={look.icon}
            hue={look.hue}
            eyebrow={
              <>
                <Chip hue={typeHue[entry.type]}>{typeLabel[entry.type]}</Chip>
                <Chip hue={status.hue} mark={status.mark}>
                  {statusLabel[entry.status]}
                </Chip>
                <span className="when">{formatEntryDate(entry)}</span>
              </>
            }
            title={entry.title}
            lede={entry.abstract}
            toc={toc}
          >
            {lead && (
              <Sheet className="rs-lead" hue={look.hue} no="Fig. 1" caption={lead.caption} id="figure-1">
                {lead.figure ?? <ResearchCover slug={entry.slug} title={entry.title} />}
              </Sheet>
            )}
            {jump.length > 0 && (
              <p className="rs-jump">
                <span>Go to</span>
                {jump.map((s) => (
                  <TextLink key={s.id} href={`#${s.id}`}>
                    {s.title} <span aria-hidden="true">↓</span>
                  </TextLink>
                ))}
                {entry.links.slice(0, 1).map((l) => (
                  <TextLink key={l.href} href={l.href}>
                    {l.label}
                  </TextLink>
                ))}
              </p>
            )}
            {properties && properties.length > 0 && (
              <div className="rs-props">
                <Properties items={properties.slice(0, 4)} />
              </div>
            )}
          </PageHeader>
        </div>

        <Body />

        {(entry.tags.length > 0 || entry.links.length > 0) && (
          <div className="rs-foot">
            <Tags items={entry.tags} label="Topics" />
            {entry.links.length > 0 && (
              <div className="rs-foot-links">
                {entry.links.map((l) => (
                  <TextLink key={l.href} href={l.href}>
                    {l.label}
                  </TextLink>
                ))}
              </div>
            )}
          </div>
        )}

        {project && (
          <section className="rs-related" aria-labelledby={RELATED.id}>
            <SectionHeader {...RELATED} />
            <ProjectCard project={project} variant="compact" tags areas={false} />
          </section>
        )}
      </div>

      <Pager
        prev={
          newer
            ? { href: researchHref(newer.slug), title: newer.title, label: "Newer" }
            : { href: "/research/", title: "Research index", label: "Back" }
        }
        next={older ? { href: researchHref(older.slug), title: older.title, label: "Older" } : undefined}
      />
    </Page>
  );
}
