import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { sourceLink } from "@/lib/sources";
import { Icon, PageIcon, ProjectChips, ProjectCover, hueClass, lookOfProject, lookOfResearch } from "@/components/kit";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, lacks, numberId } from "@/components/projects/extras";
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
const isGitHub = (href: string) => href.startsWith("https://github.com/");

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const look = lookOfProject(p.slug);
  const numbers = allNumbers(p);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const when = extra?.when ?? p.year;

  // A project with a write-up but no "What it is" (the header already says it) or no "How" (too little is public) skips the section.
  const showOverview = body ? !!body.Overview : true;
  const showHow = !lacks(p.slug, "how") && (body ? !!body.How : p.details.length > 0);
  const showNumbers = numbers.length > 0 || !!extra?.noNumbers;
  const showStack = !lacks(p.slug, "stack") && (!!extra?.stack || p.stack.length > 0);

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

  // Status, areas and Private are the chips under the lede; these are the facts they don't carry.
  const facts = [{ label: "When", value: when }, extra?.context ?? { label: "Kind", value: p.short }];

  return (
    <Page
      hue={look.hue}
      toc={toc}
      facts={{
        title: "Project",
        items: [
          ...facts,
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
          icon={look.icon}
          eyebrow={
            <>
              <TextLink href="/projects/">Projects</TextLink>
              <i aria-hidden="true" />
              <b>{p.name}</b>
              {p.command && <span className="cmd">{p.command}</span>}
            </>
          }
          title={extra?.headline ?? p.name}
          lede={extra?.lede ?? p.summary}
          toc={toc}
        >
          <div className="pj-chips">
            <ProjectChips project={p} />
          </div>
          {p.links.length > 0 && (
            <div className="cta">
              {p.links.map((l, n) => (
                <ButtonLink key={l.href} href={l.href} variant={n === 0 ? "primary" : "secondary"}>
                  <Icon name={isGitHub(l.href) ? "github" : "ext"} size={15} />
                  {l.label}
                </ButtonLink>
              ))}
            </div>
          )}
          {/* A flagship's picture is its diagram, under "How it works". Every other page opens on its cover. */}
          {extra?.decision ? (
            <Decision record={extra.decision} />
          ) : (
            <ProjectCover slug={p.slug} label className="pj-cover" />
          )}
          {/* The rail shows these on wide screens, so this strip is for narrow ones. */}
          <div className="pj-props">
            <Properties items={facts} />
          </div>
        </PageHeader>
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
          <Prose className="mt-s4">
            {body?.How ? (
              <body.How />
            ) : (
              p.details.map((d) => <p key={d}>{d}</p>)
            )}
          </Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader {...SECTION.numbers} />
          {numbers.length > 0 ? (
            <div className="pj-panel pj-nums">
              <Table stack label={`Numbers for ${p.name}`}>
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Number</th>
                    <th scope="col">What it measures, and its source</th>
                  </tr>
                </thead>
                <tbody>
                  {numbers.map((m, n) => {
                    const src = sourceLink(m.source);
                    return (
                      <tr key={m.value + m.label} id={numberId(n)}>
                        <th scope="row" className="num">
                          {m.value}
                        </th>
                        <td>
                          <span className="pj-num-l">{m.label}</span>
                          <small>
                            {src ? (
                              <SmartLink className="pj-src" href={src.href}>
                                {m.source}
                                <span aria-hidden="true"> {src.href.startsWith("/now") ? "→" : "↗"}</span>
                              </SmartLink>
                            ) : (
                              m.source
                            )}
                          </small>
                        </td>
                      </tr>
                    );
                  })}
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
            <Tags items={p.stack} label="Stack" />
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
          <div className="entries" role="list" aria-label="Related research">
            {related.map((e) => {
              const el = lookOfResearch(e.slug);
              return (
                <article key={e.slug} className={`entry ${hueClass(el.hue)}`} role="listitem">
                  <PageIcon icon={el.icon} hue={el.hue} size="lg" />
                  <div>
                    <h3>
                      <SmartLink href={researchHref(e.slug)}>{e.title}</SmartLink>
                      <span className="go" aria-hidden="true">
                        <span className="go-l">Read </span>→
                      </span>
                    </h3>
                    <p className="entry-meta">
                      {typeLabel[e.type]}
                      <i aria-hidden="true" />
                      <span className="num">{formatEntryDate(e)}</span>
                      <i aria-hidden="true" />
                      {statusLabel[e.status]}
                    </p>
                    <p className="entry-sum">{e.abstract}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
