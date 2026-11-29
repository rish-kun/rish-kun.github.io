import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, stackOf } from "@/components/projects/extras";
import { Decision, Numbers, Parts } from "@/components/projects/parts";
import {
  Chip,
  Icon,
  PageIcon,
  ProjectCover,
  Unbroken,
  hueClass,
  isBuildingNow,
  lookOfProject,
  lookOfResearch,
  statusLook,
  typeHue,
} from "@/components/kit";
import {
  ButtonLink,
  Page,
  PageHeader,
  Pager,
  Properties,
  Prose,
  Row,
  Rows,
  SectionHeader,
  SmartLink,
  Tags,
  TextLink,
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

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");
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
    ...(p.links.length ? [SECTION.links] : []),
    ...(related.length ? [SECTION.research] : []),
  ];

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  return (
    // The atmosphere is the project's own hue.
    <Page
      mesh={[look.hue, "grey"]}
      toc={toc}
      facts={{
        title: "Project",
        items: [
          { label: "When", value: when },
          { label: "Areas", value: p.areas.join(", ") },
          ...(extra?.context ? [extra.context] : []),
          { label: "Source", value: isPrivate ? "Private" : "Public" },
          ...(p.links.length
            ? [
                {
                  label: "Links",
                  value: (
                    <span className="pj-rail-links">
                      {p.links.map((l) => (
                        <TextLink key={l.href} href={l.href}>
                          {l.label}
                        </TextLink>
                      ))}
                    </span>
                  ),
                },
              ]
            : []),
        ],
      }}
    >
      <div className="pj-head">
        <PageHeader
          eyebrow={
            <>
              <PageIcon icon={look.icon} hue={look.hue} size="md" />
              <b>{p.name}</b>
              {p.command && <span className="cmd">{p.command}</span>}
              {(isBuildingNow(p) || isPrivate) && (
                <span className="pj-state">
                  {isBuildingNow(p) && (
                    <Chip hue="green" mark="dot">
                      Building now
                    </Chip>
                  )}
                  {isPrivate && (
                    <Chip outline icon="lock">
                      Private
                    </Chip>
                  )}
                </span>
              )}
            </>
          }
          title={<Unbroken>{extra?.headline ?? p.name}</Unbroken>}
          lede={<Unbroken>{extra?.lede ?? p.summary}</Unbroken>}
        >
          {p.links.length > 0 && (
            <div className="cta">
              {p.links.map((l, n) => (
                <ButtonLink key={l.href} href={l.href} variant={n === 0 ? "primary" : "secondary"}>
                  {onGitHub(l.href) && <Icon name="github" size={15} />}
                  {l.label}
                  {!onGitHub(l.href) && <Icon name="ext" size={14} />}
                </ButtonLink>
              ))}
            </div>
          )}
        </PageHeader>

        {/* What the project does, drawn. It plays once when the page arrives. */}
        <ProjectCover slug={p.slug} play="load" label className="pj-cover" />

        {extra?.decision && <Decision record={extra.decision} />}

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

      {p.links.length > 0 && (
        <section aria-labelledby={SECTION.links.id}>
          <SectionHeader {...SECTION.links} />
          <ul className="pj-links">
            {p.links.map((l) => (
              <li key={l.href}>
                {/* The whole row is the link, like a row in a list of pages. */}
                <SmartLink href={l.href} className="pj-link">
                  <Icon name={onGitHub(l.href) ? "github" : "link"} size={15} />
                  <b>{l.label}</b>
                  <span className="pj-link-url">{bare(l.href)}</span>
                  <Icon name="ext" size={13} className="pj-link-go" />
                </SmartLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby={SECTION.research.id}>
          <SectionHeader {...SECTION.research} />
          <Rows label="Related research">
            {related.map((e) => {
              const entry = lookOfResearch(e.slug);
              const status = statusLook[e.status];
              return (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={e.abstract}
                  icon={<PageIcon icon={entry.icon} hue={entry.hue} size="md" />}
                  // The same chips, in the same order, as the entry's card on the research index.
                  meta={
                    <>
                      <span className="pj-rel-chips">
                        <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>
                        <Chip hue={status.hue === "grey" ? undefined : status.hue} mark={status.mark}>
                          {statusLabel[e.status]}
                        </Chip>
                      </span>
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
        The rail shows these facts on wide screens. Where there is no rail they close the page,
        so a phone reaches the first section without a strip of metadata in the way.
      */}
      <section className="pj-props" aria-label="Project details">
        <Properties
          items={[
            { label: "When", value: <span className="num">{when}</span> },
            { label: "Areas", value: p.areas.join(", ") },
            extra?.context ?? { label: "Kind", value: p.short },
            { label: "Source", value: isPrivate ? "Private" : "Public" },
          ]}
        />
      </section>

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
