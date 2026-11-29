import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { pageMetadata } from "@/lib/metadata";
import {
  Page,
  PageHeader,
  Pager,
  Properties,
  StatusBadge,
  Tags,
  TextLink,
  TocMobile,
  type TocItem,
} from "@/components/ui";
import { ResearchCover, lookOfResearch } from "@/components/kit";
import { statusTone } from "@/components/research";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts; the text itself is content/research/<slug>/body.tsx.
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
  return pageMetadata({
    title: entry.title,
    description: entry.abstract,
    path: researchHref(entry.slug),
    image: `${researchHref(entry.slug)}og.png`,
  });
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
    // The atmosphere is in the entry's own hue, the same one its cover, its figures and its sidebar tile use.
    <Page
      mesh={[look.hue, "grey"]}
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
            ? [{ label: "Project", value: <TextLink href={projectHref(project.slug)}>{project.name}</TextLink> }]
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
      <div className="rs-head">
        <PageHeader
          icon={look.icon}
          eyebrow={
            <>
              {typeLabel[entry.type]}
              <i aria-hidden="true" />
              <span className="when">{formatEntryDate(entry)}</span>
              <i aria-hidden="true" />
              <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
            </>
          }
          title={entry.title}
          lede={entry.abstract}
        >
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
        </PageHeader>

        {/* The entry's drawing, once, as the page arrives. The same order as a project page: title, cover, facts. */}
        <ResearchCover slug={entry.slug} title={entry.title} play="load" className="rs-cover" />

        {properties && properties.length > 0 && (
          <div className="rs-props">
            <Properties items={properties.slice(0, 4)} />
          </div>
        )}
        <TocMobile items={toc} />
      </div>

      <Body />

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
