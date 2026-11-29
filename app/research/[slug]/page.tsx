import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatEntryDate, getResearch, research, researchHref, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { pageMetadata } from "@/lib/metadata";
import {
  Page,
  PageHeader,
  Pager,
  Properties,
  Tags,
  TextLink,
  TocMobile,
  type TocItem,
} from "@/components/ui";
import { PageIcon, ResearchCover, Unbroken, hueClass, lookOfResearch } from "@/components/kit";
import { EntryChips } from "@/components/research/EntryChips";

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

  const at = research.findIndex((e) => e.slug === entry.slug);
  const newer = research[at - 1];
  const older = research[at + 1];

  const jump = (entry.jump ?? [])
    .map((id) => entry.sections?.find((s) => s.id === id))
    .filter((s) => !!s);

  const facts = (properties ?? []).slice(0, 4);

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
      // The rail carries the entry's own facts. Type, year and status are in the eyebrow, and the topics close the page.
      facts={
        facts.length
          ? {
              title: "Entry",
              items: [
                ...facts,
                ...(entry.updated
                  ? [{ label: "Updated", value: formatEntryDate({ year: entry.year, date: entry.updated }) }]
                  : []),
              ],
            }
          : undefined
      }
    >
      <div className="rs-head">
        <PageHeader
          // The same line as a project page: the page's tile, what it is, when, and its state at the end.
          eyebrow={
            <>
              <PageIcon icon={look.icon} hue={look.hue} size="md" />
              <b>{typeLabel[entry.type]}</b>
              <span className="when">{formatEntryDate(entry)}</span>
              <span className="eyebrow-end">
                <EntryChips entry={entry} only="status" />
              </span>
            </>
          }
          title={entry.title}
          lede={<Unbroken>{entry.abstract}</Unbroken>}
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

        {/* The entry's drawing, once, as the page arrives. The same order as a project page: title, cover, then the text. */}
        <div className={`reg ${hueClass(look.hue)}`}>
          <ResearchCover slug={entry.slug} title={entry.title} play="load" className="rs-cover" />
        </div>
        <TocMobile items={toc} />
      </div>

      <Body />

      {/*
        The rail shows the entry's facts on wide screens. Where there is no rail they close the page,
        so a phone reaches the first section without a strip of metadata in the way.
      */}
      {facts.length > 0 && (
        <div className="rs-props">
          <Properties items={facts} />
        </div>
      )}

      <div className="rs-foot">
        <Tags items={entry.tags} label="Topics" />
        {(entry.links.length > 0 || newer) && (
          <div className="rs-foot-links">
            {entry.links.map((l) => (
              <TextLink key={l.href} href={l.href}>
                {l.label}
              </TextLink>
            ))}
            {/* Only where the pager below does not already lead back to the index. */}
            {newer && <TextLink href="/research/">All research</TextLink>}
          </div>
        )}
      </div>

      <Pager
        prev={
          newer
            ? { href: researchHref(newer.slug), title: newer.title, label: "Newer" }
            : { href: "/research/", title: "All research", label: "Back" }
        }
        next={older ? { href: researchHref(older.slug), title: older.title, label: "Older" } : undefined}
      />
    </Page>
  );
}
