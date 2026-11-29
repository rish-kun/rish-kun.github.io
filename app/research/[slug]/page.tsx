import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { pageMetadata } from "@/lib/metadata";
import { hueClass, lookOfResearch } from "@/lib/kit/looks";
import { Icon } from "@/components/kit/Icon";
import { ResearchCover } from "@/components/kit/covers/ResearchCovers";
import { Kind, Mention, Page, PageHeader, Pager, Properties, StatusBadge, Tags, TextLink, type TocItem } from "@/components/ui";
import { statusTone } from "@/components/research";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts; the text itself is content/research/<slug>/body.tsx. The entry's
 * hue (lib/kit/looks.ts) is set once on the body wrapper, and every chart
 * and diagram inside draws its series and accents from it.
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
  const { Body, properties } = body;

  const look = lookOfResearch(entry.slug);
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
  ];

  return (
    <Page
      toc={toc}
      facts={{
        title: "Entry",
        items: [
          { label: "Type", value: typeLabel[entry.type] },
          { label: "Status", value: statusLabel[entry.status] },
          { label: entry.date ? "Published" : "Year", value: formatEntryDate(entry) },
          ...(entry.updated
            ? [{ label: "Updated", value: formatEntryDate({ year: entry.year, date: entry.updated }) }]
            : []),
          ...(project
            ? [{ label: "Project", value: <Mention href={projectHref(project.slug)}>{project.name}</Mention> }]
            : []),
          ...(entry.links.length
            ? [
                {
                  label: "Links",
                  value: entry.links.map((l) => (
                    <span key={l.href} style={{ display: "block" }}>
                      <TextLink href={l.href}>{l.label}</TextLink>
                    </span>
                  )),
                },
              ]
            : []),
          { label: "Topics", value: entry.tags.join(", ") },
        ],
      }}
    >
      <ResearchCover slug={entry.slug} title={entry.title} className="page-cover rs-cover" />

      <div className="rs-head">
        <PageHeader
          icon={look.icon}
          hue={look.hue}
          eyebrow={
            <>
              <Kind>{typeLabel[entry.type]}</Kind>
              <span className="when">{formatEntryDate(entry)}</span>
              <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
            </>
          }
          title={entry.title}
          lede={entry.abstract}
          toc={toc}
        >
          {jump.length > 0 && (
            <p className="rs-jump">
              <span>Go to</span>
              {jump.map((s) => (
                <TextLink key={s.id} href={`#${s.id}`}>
                  {s.title}
                  <Icon name="arrow" size={12} className="rs-down" />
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

      <div className={hueClass(look.hue)}>
        <Body />
      </div>

      <div className="rs-foot">
        <Tags items={entry.tags} label="Topics" />
        <div className="rs-foot-links">
          {entry.links.map((l) => (
            <TextLink key={l.href} href={l.href}>
              {l.label}
            </TextLink>
          ))}
          <TextLink href="/research/">All research</TextLink>
        </div>
      </div>

      <div className="rs-pager">
        <Pager
          prev={
            newer
              ? { href: researchHref(newer.slug), title: newer.title, label: "Newer" }
              : { href: "/research/", title: "Research index", label: "Back" }
          }
          next={older ? { href: researchHref(older.slug), title: older.title, label: "Older" } : undefined}
        />
      </div>
    </Page>
  );
}
