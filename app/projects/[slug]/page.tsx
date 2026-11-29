import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch } from "@/content/research";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { lookOfProject } from "@/lib/kit/looks";
import { isBuildingNow } from "@/lib/kit/status";
import { sourceLink } from "@/lib/sources";
import { ResearchCard } from "@/components/blueprint";
import { Chip } from "@/components/kit";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, numberId, stackOf } from "@/components/projects/extras";
import { LeadFigure } from "@/components/projects/figures";
import { Decision, Parts } from "@/components/projects/parts";
import {
  ButtonLink,
  Note,
  Page,
  PageHeader,
  Pager,
  Properties,
  Prose,
  SectionHeader,
  SmartLink,
  Table,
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
  return pageMetadata({
    title: p.name,
    description: p.summary,
    path: projectHref(p.slug),
    image: `${projectHref(p.slug)}og.png`,
  });
}

/** Keeps a hyphenated name ("claude-tracker", "eligibility-aware") on one line of a balanced headline. */
function Headline({ text }: { text: string }) {
  return text.split(" ").map((word, n) => (
    <Fragment key={n}>
      {n > 0 && " "}
      {word.includes("-") ? <span className="pj-nb">{word}</span> : word}
    </Fragment>
  ));
}

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Where a number comes from: a link when the source is public, plain text when it isn't. */
function Source({ source }: { source: string }) {
  const link = sourceLink(source);
  if (!link) return <small>{source}</small>;
  return (
    <small>
      <SmartLink className="pj-src" href={link.href} aria-label={`${source}: ${link.label}`}>
        {source}
        <span aria-hidden="true"> {link.href.startsWith("http") || link.href.endsWith(".pdf") ? "↗" : "→"}</span>
      </SmartLink>
    </small>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const look = lookOfProject(p.slug);
  const numbers = allNumbers(p);
  const stack = stackOf(p);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const isPrivate = p.visibility === "private";
  const when = extra?.when ?? p.year;

  // A section with nothing of its own to say is left out, heading and all.
  const showOverview = body ? !!body.Overview : true;
  const showHow = !extra?.noHow && (body ? !!body.How : p.details.length > 0);
  const showNumbers = numbers.length > 0 || !!extra?.noNumbers;
  const showStack = !!extra?.stack || stack.length > 0;

  const toc: TocItem[] = [
    ...(showOverview ? [SECTION.overview] : []),
    ...(showHow ? [SECTION.how] : []),
    ...(showNumbers ? [SECTION.numbers] : []),
    ...(showStack ? [SECTION.stack] : []),
    SECTION.links,
    ...(related.length ? [SECTION.research] : []),
  ];

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  return (
    <Page toc={toc}>
      <div className="pj-head">
        <PageHeader
          icon={look.icon}
          hue={look.hue}
          eyebrow={
            <>
              <TextLink href="/projects/">Projects</TextLink>
              <i aria-hidden="true" />
              <b>{p.name}</b>
              {p.command && <code className="cmd">{p.command}</code>}
              {(isBuildingNow(p) || isPrivate) && (
                <span className="pj-flags">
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
          title={<Headline text={extra?.headline ?? p.name} />}
          lede={extra?.lede ?? p.summary}
        >
          {p.links.length > 0 && (
            <div className="cta">
              {p.links.map((l, n) => (
                <ButtonLink key={l.href} href={l.href} variant={n === 0 ? "primary" : "secondary"}>
                  {l.label} <span aria-hidden="true">↗</span>
                </ButtonLink>
              ))}
            </div>
          )}
        </PageHeader>
      </div>

      {/* The drawing, then the facts about it: one block under the headline. */}
      <div className="pj-top">
        <LeadFigure project={p} />
        <div className="pj-props">
          <Properties
            items={[
              { label: "When", value: <span className="num">{when}</span> },
              { label: "Areas", value: p.areas.join(", ") },
              extra?.context ?? { label: "Kind", value: p.short },
              { label: "Source", value: isPrivate ? "Private repository" : "Public repository" },
            ]}
          />
        </div>
        {extra?.decision && <Decision record={extra.decision} />}
        <TocMobile items={toc} />
      </div>

      {showOverview && (
        <section aria-labelledby={SECTION.overview.id}>
          <SectionHeader {...SECTION.overview} />
          <Prose className="mt-s4">{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
        </section>
      )}

      {showHow && (
        <section aria-labelledby={SECTION.how.id}>
          <SectionHeader {...SECTION.how} />
          <Prose className="mt-s4">{body?.How ? <body.How /> : p.details.map((d) => <p key={d}>{d}</p>)}</Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader {...SECTION.numbers} />
          {numbers.length > 0 ? (
            <div className="pj-nums">
              <Table stack label={`Numbers for ${p.name}`}>
                <thead>
                  <tr>
                    <th scope="col">Number</th>
                    <th scope="col">What it measures</th>
                  </tr>
                </thead>
                <tbody>
                  {numbers.map((m, n) => (
                    <tr key={m.value + m.label} id={numberId(n)}>
                      <th scope="row" className="num">
                        {m.value}
                      </th>
                      <td>
                        <span className="text-ink">{m.label}</span>
                        <Source source={m.source} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <Note>{extra?.noNumbers}</Note>
          )}
        </section>
      )}

      {showStack && (
        <section aria-labelledby={SECTION.stack.id}>
          <SectionHeader {...SECTION.stack} />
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

      <section aria-labelledby={SECTION.links.id}>
        <SectionHeader {...SECTION.links} />
        {p.links.length > 0 ? (
          <ul className="pj-links">
            {p.links.map((l) => (
              <li key={l.href}>
                <TextLink href={l.href}>{l.label}</TextLink>
                <span>{bare(l.href)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pj-private">
            Private, so there’s nothing to link. I’m happy to walk through it:{" "}
            <SmartLink className="lnk" href={mailto}>
              email me
            </SmartLink>
            .
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section aria-labelledby={SECTION.research.id}>
          <SectionHeader {...SECTION.research} />
          <ul className="pj-research" aria-label="Related research">
            {related.map((e) => (
              <li key={e.slug}>
                <ResearchCard entry={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
