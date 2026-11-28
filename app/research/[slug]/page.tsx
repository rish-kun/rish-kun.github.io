import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { lookOfResearch, statusLook, typeHue } from "@/content/wiki";
import { backlinkCount } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import {
  ButtonLink,
  Chip,
  Chips,
  Icon,
  Page,
  PageHeader,
  PageIcon,
  PageLink,
  Pager,
  Properties,
  type Property,
  type TocItem,
} from "@/components/ui";
import { FallbackCover } from "@/components/research/Covers";
import { Backlinks } from "@/components/wiki/Backlinks";

/*
 * The entry template: a wiki page. The cover, the icon, the properties
 * block and "Mentioned in" are built here from the entry's meta.ts and its
 * registration in content/research/bodies.tsx; the text itself is
 * content/research/<slug>/body.tsx.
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
    type: "article",
  });
}

export default async function ResearchEntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = getResearch(slug);
  if (!entry) notFound();
  const body = bodies[entry.slug];
  if (!body) throw new Error(`research/${entry.slug}: no body registered in content/research/bodies.tsx`);
  const { Body, Cover } = body;

  const path = researchHref(entry.slug);
  const look = lookOfResearch(entry.slug);
  const status = statusLook[entry.status];
  const project = entry.project ? getProject(entry.project) : undefined;
  const at = research.findIndex((e) => e.slug === entry.slug);
  const before = research[at - 1];
  const after = research[at + 1];
  const mentioned = backlinkCount(path) > 0;

  const jump = (body.jump ?? []).map((id) => {
    const section = entry.sections?.find((s) => s.id === id);
    if (!section) throw new Error(`research/${entry.slug}: jump "${id}" is not a section in meta.ts`);
    return section;
  });

  const toc: TocItem[] = [
    ...(entry.sections ?? []),
    { id: "notes", title: "Notes" },
    { id: "sources", title: "Sources" },
    ...(mentioned ? [{ id: "mentioned-in", title: "Mentioned in" }] : []),
  ];

  /* Type, status, year and project are what meta.ts states; the rest are the entry's own rows. */
  const properties: Property[] = [
    { label: "Type", icon: "tag", value: <Chip hue={typeHue[entry.type]}>{typeLabel[entry.type]}</Chip> },
    {
      label: "Status",
      icon: "status",
      value: (
        <Chip hue={status.hue} mark={status.mark}>
          {statusLabel[entry.status]}
        </Chip>
      ),
    },
    {
      label: entry.date ? "Published" : "Year",
      icon: "cal",
      value: (
        <>
          <span className="num">{formatEntryDate(entry)}</span>
          {entry.updated && (
            <span className="sub">updated {formatEntryDate({ year: entry.year, date: entry.updated })}</span>
          )}
        </>
      ),
    },
    ...(project
      ? [{ label: "Project", icon: "link" as const, value: <PageLink href={projectHref(project.slug)}>{project.name}</PageLink> }]
      : []),
    ...(body.properties ?? []),
    ...(entry.tags.length
      ? [
          {
            label: "Topics",
            icon: "hash" as const,
            value: (
              <Chips label="Topics">
                {entry.tags.map((t) => (
                  <Chip key={t} outline>
                    {t}
                  </Chip>
                ))}
              </Chips>
            ),
          },
        ]
      : []),
  ];

  return (
    <Page
      toc={toc}
      cover={Cover ? <Cover /> : <FallbackCover hue={look.hue} icon={look.icon} title={entry.title} />}
      icon={<PageIcon size="lg" icon={look.icon} hue={look.hue} />}
    >
      <PageHeader
        eyebrow={`Research · ${typeLabel[entry.type]}`}
        title={entry.title}
        lede={entry.abstract}
        toc={toc}
      >
        {(jump.length > 0 || entry.links.length > 0) && (
          <div className="cta rs-jump">
            {jump.map((s) => (
              <ButtonLink key={s.id} href={`#${s.id}`}>
                {s.title}
                <Icon name="arrow" size={14} className="rs-down" />
              </ButtonLink>
            ))}
            {entry.links.length > 0 && (
              <span className="txt">
                {entry.links.map((l) => (
                  <a key={l.href} className="tl" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                    <Icon name="ext" size={12} />
                  </a>
                ))}
              </span>
            )}
          </div>
        )}
        <Properties items={properties} />
      </PageHeader>

      {/* The entry's hue, for the charts and diagrams in the body. */}
      <div className={`rs-body h-${look.hue}`}>
        <Body />
      </div>

      <Backlinks path={path} />

      <Pager
        prev={
          before
            ? { href: researchHref(before.slug), title: before.navTitle ?? before.title }
            : { href: "/research/", title: "All research", label: "Back to" }
        }
        next={after ? { href: researchHref(after.slug), title: after.navTitle ?? after.title } : undefined}
      />
    </Page>
  );
}
