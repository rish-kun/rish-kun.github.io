import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { CHAPTER, projectNo, researchByNo, researchNo, researchSections } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader, Pager, Properties, StatusBadge, Tags, TextLink, type TocItem } from "@/components/ui";
import { statusTone } from "@/components/research";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts; the text itself is content/research/<slug>/body.tsx. The
 * entry's number (2.1) and its section numbers (2.1.4) come from
 * lib/handbook.ts and are never typed in.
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
  const { Body, properties, jump = [] } = body;

  const project = entry.project ? getProject(entry.project) : undefined;
  const sections = researchSections(entry.slug);

  // Previous and next follow the numbering, the way the pages of a manual do.
  const at = researchByNo.findIndex((e) => e.slug === entry.slug);
  const before = researchByNo[at - 1];
  const after = researchByNo[at + 1];

  const jumps = jump.map((id) => {
    const section = sections.find((s) => s.id === id);
    if (!section) throw new Error(`research/${entry.slug}: jump "${id}" is not a section in meta.ts`);
    return section;
  });

  const toc: TocItem[] = sections;
  const hasProjectCell = properties?.some((p) => p.label === "Project");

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
          ...(project && !hasProjectCell
            ? [
                {
                  label: "Project",
                  value: (
                    <TextLink href={projectHref(project.slug)}>
                      {projectNo(project.slug)} {project.name}
                    </TextLink>
                  ),
                },
              ]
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
          eyebrow={
            <>
              <b>{typeLabel[entry.type]}</b>
              <i aria-hidden="true" />
              <span className="when">{formatEntryDate(entry)}</span>
              <i aria-hidden="true" />
              <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
            </>
          }
          title={entry.title}
          lede={entry.abstract}
          toc={toc}
        >
          {jumps.length > 0 && (
            <nav className="rs-jump" aria-label="Go straight to">
              <span className="lab">Go to</span>
              {jumps.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  <span className="num">{s.no}</span> <span className="rs-t">{s.title}</span>
                </a>
              ))}
            </nav>
          )}
          {properties && properties.length > 0 && (
            <div className="rs-props">
              <Properties items={properties.slice(0, 4)} />
            </div>
          )}
        </PageHeader>
      </div>

      <Body />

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

      <Pager
        prev={
          before
            ? { href: researchHref(before.slug), title: before.title, label: `Previous, ${researchNo(before.slug)}` }
            : {
                href: CHAPTER.research.href,
                title: CHAPTER.research.title,
                label: `Chapter ${CHAPTER.research.no}`,
              }
        }
        next={
          after
            ? { href: researchHref(after.slug), title: after.title, label: `Next, ${researchNo(after.slug)}` }
            : { href: CHAPTER.now.href, title: CHAPTER.now.title, label: `Next chapter, ${CHAPTER.now.no}` }
        }
      />
    </Page>
  );
}
