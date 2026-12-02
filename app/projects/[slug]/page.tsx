import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, formatEntryDate } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, stackOf } from "@/components/projects/extras";
import { Decision, Numbers, Parts } from "@/components/projects/parts";
import {
  Icon,
  PageIcon,
  ProjectCover,
  Unbroken,
  hueClass,
  isBuildingNow,
  lookOfProject,
  lookOfResearch,
} from "@/components/kit";
import { EntryChips } from "@/components/research/EntryChips";
import {
  ButtonLink,
  Page,
  PageHeader,
  Pager,
  Prose,
  Row,
  Rows,
  SectionHeader,
  Tags,
  TocMobile,
  type TocItem,
} from "@/components/ui";
import "@/components/projects/projects.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMetadata({ title: p.name, description: p.summary, path: projectHref(p.slug),
    image: `${projectHref(p.slug)}og.png`,
  });
}

const onGitHub = (href: string) => href.startsWith("https://github.com/");

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const look = lookOfProject(p.slug);
  const hue = hueClass(look.hue);
  const numbers = allNumbers(p);
  const stack = stackOf(p);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const isPrivate = p.visibility === "private";
  const when = extra?.when ?? p.year;

  // A project with a write-up but no "What it is" (the header already says it) or no "How" (too little is public) skips the section.
  const showOverview = body ? !!body.Overview : true;
  const showHow = !extra?.noHow && (body ? !!body.How : p.details.length > 0);
  // A section is there when it has something in it: no numbers, no Numbers heading.
  const showNumbers = numbers.length > 0;
  // A stack is technologies. A project whose list names none has no Stack section.
  const showStack = !!extra?.stack || stack.length > 0;

  const toc: TocItem[] = [
    ...(showOverview ? [SECTION.overview] : []),
    ...(showHow ? [SECTION.how] : []),
    ...(showNumbers ? [SECTION.numbers] : []),
    ...(showStack ? [SECTION.stack] : []),
    ...(related.length ? [SECTION.research] : []),
  ];

  // The rail lists the decision record first; the collapsible list on narrow screens starts under it, so it does not.
  const railToc: TocItem[] = extra?.decision ? [SECTION.decision, ...toc] : toc;

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  return (
    // The atmosphere is the project's own hue. The rail is the page's contents and nothing else.
    <Page light={look.hue} toc={railToc}>
      <div className="pj-head">
        <PageHeader
          // The project's tile and name, and one quiet word on its state. The headline under it is the strong placement.
          eyebrow={
            <>
              <PageIcon icon={look.icon} hue={look.hue} size="md" />
              <b>{p.name}</b>
              {(isBuildingNow(p) || isPrivate) && (
                <span className="eyebrow-end pj-state">
                  {isBuildingNow(p) && <span className="pj-live">Building now</span>}
                  {isPrivate && (
                    <span>
                      <Icon name="lock" size={11} />
                      Private
                    </span>
                  )}
                </span>
              )}
            </>
          }
          title={<Unbroken>{extra?.headline ?? p.name}</Unbroken>}
          lede={<Unbroken>{extra?.lede ?? p.summary}</Unbroken>}
        >
          {/* The project's actions, once. The same weight for each: the page is read first, and these are the way out. */}
          {p.links.length > 0 && (
            <div className="cta">
              {p.links.map((l) => (
                <ButtonLink key={l.href} href={l.href}>
                  {onGitHub(l.href) && <Icon name="github" size={15} />}
                  {l.label}
                  {!onGitHub(l.href) && <Icon name="ext" size={14} />}
                </ButtonLink>
              ))}
            </div>
          )}
        </PageHeader>

        {/* The decision comes straight after the headline; the drawing follows it. */}
        {extra?.decision && <Decision record={extra.decision} numbers={numbers} />}

        {/* What the project does, drawn. It plays once when the page arrives. */}
        <ProjectCover slug={p.slug} play="load" label className="pj-cover" />

        {/* A page of three or four sections is short enough to scroll; the list is for the long ones. */}
        {toc.length >= 5 && <TocMobile items={toc} />}
      </div>

      {showOverview && (
        <section aria-labelledby={SECTION.overview.id}>
          <SectionHeader {...SECTION.overview} />
          <Prose className="mt-s4">{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
        </section>
      )}

      {showHow && (
        <section className={hue} aria-labelledby={SECTION.how.id}>
          <SectionHeader {...SECTION.how} bare={!!body?.Diagram || !!body?.panelFirst} />
          {body?.Diagram && <body.Diagram />}
          <Prose className={body?.Diagram ? "pj-after-dg" : body?.panelFirst ? "" : "mt-s4"}>
            {body?.How ? <body.How /> : p.details.map((d) => <p key={d}>{d}</p>)}
          </Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader {...SECTION.numbers} bare />
          <Numbers label={`Numbers for ${p.name}`} items={numbers} />
        </section>
      )}

      {showStack && (
        <section aria-labelledby={SECTION.stack.id}>
          <SectionHeader {...SECTION.stack} bare={!!extra?.stack} />
          {extra?.stack ? (
            <Parts
              label={`Stack for ${p.name}`}
              rows={extra.stack.map((s) => ({
                part: s.layer,
                does: (
                  <>
                    {s.tools}
                    {s.path && <small className="mono">{s.path}</small>}
                  </>
                ),
              }))}
            />
          ) : (
            <Tags items={stack} label="Stack" />
          )}
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby={SECTION.research.id}>
          <SectionHeader {...SECTION.research} />
          <Rows label="Related research">
            {related.map((e) => {
              const entry = lookOfResearch(e.slug);
              return (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={<Unbroken>{e.abstract}</Unbroken>}
                  icon={<PageIcon icon={entry.icon} hue={entry.hue} size="md" />}
                  // The same chips, in the same order, as the entry's card on the research index.
                  meta={
                    <>
                      <EntryChips entry={e} />
                      <span className="when">{formatEntryDate(e)}</span>
                    </>
                  }
                />
              );
            })}
          </Rows>
        </section>
      )}

      {/*
        When, areas, source and the command close the page at every width: a reader meets the
        work first and the filing details last.
      */}
      <section aria-label="Project details">
        <dl className="pj-facts">
          {[
            { label: "When", value: <span className="num">{when}</span> },
            { label: "Areas", value: p.areas.join(", ") },
            extra?.context ?? { label: "Kind", value: p.short },
            { label: "Source", value: isPrivate ? "Private" : "Public" },
            ...(p.command ? [{ label: "Command", value: <code>{p.command}</code> }] : []),
          ].map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
