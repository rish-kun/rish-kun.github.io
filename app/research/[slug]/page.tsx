import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref } from "@/content/projects";
import { getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { bodies } from "@/content/research/bodies";
import { researchNumbers } from "@/content/research/numbers";
import { pageMetadata } from "@/lib/metadata";
import { monthLabel } from "@/lib/timeline";
import {
  ButtonLink,
  Fact,
  Page,
  PageHeader,
  Pager,
  Properties,
  StatusBadge,
  Tags,
  TextLink,
  type TocItem,
} from "@/components/ui";
import { statusTone } from "@/components/research";

/*
 * The entry template. Everything around the text comes from the entry's
 * meta.ts and its registration in content/research/bodies.tsx; the text
 * itself is content/research/<slug>/body.tsx.
 */

/** A static export cannot have a dynamic route with no pages, so an empty index still emits one path that 404s. */
const PLACEHOLDER = "no-entries";

/** How many of the entry's numbers the rail lists. All of them are in the text and in ⌘K. */
const RAIL_NUMBERS = 3;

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
  const { Body, Lead, properties } = body;

  const project = entry.project ? getProject(entry.project) : undefined;
  const at = research.findIndex((e) => e.slug === entry.slug);
  const before = research[at - 1];
  const after = research[at + 1];

  const jump = (body.jump ?? []).map((id) => {
    const section = entry.sections?.find((s) => s.id === id);
    if (!section) throw new Error(`research/${entry.slug}: jump link "${id}" is not a section in meta.ts`);
    return section;
  });

  const numbers = (researchNumbers[entry.slug] ?? []).slice(0, RAIL_NUMBERS);

  // A month only when meta.ts carries a real date; otherwise the year.
  const month = entry.date?.slice(0, 7);
  const when = month ? month.replace("-", ".") : String(entry.year);
  const whenLabel = month ? monthLabel(month, true) : String(entry.year);

  const toc: TocItem[] = [
    ...(entry.sections ?? []),
    { id: "notes", title: "Notes" },
    { id: "sources", title: "Sources" },
  ];

  return (
    <Page
      toc={toc}
      // The rail carries the entry's numbers when it has any; an entry without results shows what it is instead.
      facts={
        numbers.length
          ? undefined
          : {
              title: "Entry",
              items: [
                { label: "Type", value: typeLabel[entry.type] },
                { label: "Status", value: statusLabel[entry.status] },
                { label: month ? "Published" : "Year", value: whenLabel },
                ...(project
                  ? [{ label: "Project", value: <TextLink href={projectHref(project.slug)}>{project.name}</TextLink> }]
                  : []),
              ],
            }
      }
      rail={
        numbers.length > 0 && (
          <>
            <h2>Numbers on this page</h2>
            <ul className="rs-nums">
              {numbers.map((n) => (
                <li key={n.value}>
                  <Fact source={n.source}>{n.value}</Fact>
                  <a href={`#${n.target ?? n.section}`}>{n.label}</a>
                </li>
              ))}
            </ul>
          </>
        )
      }
    >
      <div className="rs-head">
        <PageHeader
          eyebrow={
            <>
              <span className="rs-kind">
                <span aria-hidden="true">~</span> {typeLabel[entry.type].toLowerCase()}
              </span>
              <i aria-hidden="true" />
              <span aria-label={whenLabel}>{when}</span>
              <i aria-hidden="true" />
              <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
            </>
          }
          title={entry.title}
          lede={entry.abstract}
          toc={toc}
        >
          {(jump.length > 0 || entry.links.length > 0) && (
            <div className="cta rs-jump">
              {jump.map((s) => (
                <ButtonLink key={s.id} href={`#${s.id}`} className="btn-s">
                  {s.title} <span aria-hidden="true">↓</span>
                </ButtonLink>
              ))}
              {entry.links.length > 0 && (
                <span className="txt">
                  {entry.links.map((l) => (
                    <TextLink key={l.href} href={l.href}>
                      {l.label}
                    </TextLink>
                  ))}
                </span>
              )}
            </div>
          )}
          {Lead && <Lead />}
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
          before
            ? { href: researchHref(before.slug), title: before.title }
            : { href: "/research/", title: "Research index", label: "Back" }
        }
        next={after ? { href: researchHref(after.slug), title: after.title } : undefined}
      />
    </Page>
  );
}
