import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { formatEntryDate, getResearch, researchHref, statusLabel, typeLabel } from "@/content/research";
import { mailto } from "@/content/site";
import { areaHue, isBuildingNow, lookOfProject, lookOfResearch, statusLook, typeHue } from "@/content/wiki";
import { pageMetadata } from "@/lib/metadata";
import { allNumberRows } from "@/lib/numbers";
import { sourceLink } from "@/lib/sources";
import { ProjectCover, coverCaption } from "@/components/covers/ProjectCover";
import { bodies, hasHow } from "@/components/projects/bodies";
import { SECTION, getExtra } from "@/components/projects/extras";
import { Decision, Parts } from "@/components/projects/parts";
import { Backlinks } from "@/components/wiki/Backlinks";
import {
  ButtonLink,
  Chip,
  Chips,
  Cover,
  Fact,
  Icon,
  Note,
  Page,
  PageHeader,
  PageIcon,
  PageLink,
  Pager,
  Properties,
  Prose,
  Row,
  Rows,
  SectionHeader,
  SmartLink,
  Table,
  TextLink,
  type IconName,
  type Property,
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

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** The glyph beside the "Runs as" / "Built for" row. */
const CONTEXT_ICON: Record<string, IconName> = {
  "Runs as": "term",
  "Runs on": "sys",
  "Built for": "flag",
  Role: "user",
};

/** How many numbers the properties block previews; the table below has all of them. */
const PREVIEW = 3;

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const href = projectHref(p.slug);
  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const look = lookOfProject(p.slug);
  const caption = coverCaption[p.slug];
  const isPrivate = p.visibility === "private";
  const links = isPrivate ? [] : p.links;
  const repo = links.find((l) => l.label === "GitHub");

  // The same rows /numbers/ shows for this page, so the two can't disagree.
  const numbers = allNumberRows().filter((r) => r.page === href);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);

  const showHow = hasHow(p);
  const showNumbers = numbers.length > 0 || !!extra?.noNumbers;
  const showStack = !extra?.noStack && p.stack.length > 0;

  const toc: TocItem[] = [
    ...(extra?.decision ? [SECTION.decision] : []),
    SECTION.overview,
    ...(showHow ? [SECTION.how] : []),
    ...(showNumbers ? [SECTION.numbers] : []),
    ...(extra?.stack ? [SECTION.stack] : []),
    ...(related.length ? [SECTION.research] : []),
  ];

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  const properties: Property[] = [
    ...(isBuildingNow(p)
      ? [
          {
            label: "Status",
            icon: "status" as const,
            value: (
              <Chip hue="green" mark="dot">
                Building now
              </Chip>
            ),
          },
        ]
      : []),
    {
      label: "Area",
      icon: "tag",
      value: (
        <Chips>
          {p.areas.map((a) => (
            <Chip key={a} hue={areaHue[a]}>
              {a}
            </Chip>
          ))}
        </Chips>
      ),
    },
    { label: extra?.when ? "When" : "Year", icon: "cal", value: <span className="num">{extra?.when ?? p.year}</span> },
    ...(extra?.context
      ? [{ label: extra.context.label, icon: CONTEXT_ICON[extra.context.label] ?? "info", value: extra.context.value }]
      : []),
    ...(showStack
      ? [
          {
            label: "Stack",
            icon: "stack" as const,
            value: (
              <Chips>
                {p.stack.map((s) => (
                  <Chip key={s} outline>
                    {s}
                  </Chip>
                ))}
              </Chips>
            ),
          },
        ]
      : []),
    {
      label: "Source",
      icon: "code",
      value: links.length ? (
        <span className="pj-src">
          {links.map((l) => (
            <TextLink key={l.href} href={l.href}>
              {l === repo ? bare(l.href) : l.label}
            </TextLink>
          ))}
        </span>
      ) : (
        <>
          <Chip outline icon="lock">
            Private
          </Chip>
          <span className="sub">Described here, not linked</span>
        </>
      ),
    },
    ...(related.length
      ? [
          {
            label: "Research",
            icon: "flask" as const,
            value: (
              <span className="pj-mentions">
                {related.map((e) => (
                  <PageLink key={e.slug} href={researchHref(e.slug)} />
                ))}
              </span>
            ),
          },
        ]
      : []),
    ...(numbers.length
      ? [
          {
            label: "Numbers",
            icon: "hash" as const,
            value: (
              <ul className="pj-pn">
                {numbers.slice(0, PREVIEW).map((r) => (
                  <li key={r.id}>
                    <Fact source={r.source} page={href}>
                      {r.value}
                    </Fact>{" "}
                    {r.label}
                  </li>
                ))}
                {numbers.length > 1 && (
                  <li className="all">
                    <a className="lnk" href={`#${SECTION.numbers.id}`}>
                      All {numbers.length} in the table
                    </a>
                  </li>
                )}
              </ul>
            ),
          },
        ]
      : []),
  ];

  return (
    <Page
      toc={toc}
      cover={
        <Cover
          hue={look.hue}
          label={caption ? `Cover drawing: ${caption}.` : `Cover: the ${p.name} icon on a dotted field.`}
          note={caption}
        >
          {/* Keeps the drawing near its own proportions on a wide sheet; see .pj-cover. */}
          <span className="pj-cover">
            <ProjectCover slug={p.slug} />
          </span>
        </Cover>
      }
      icon={<PageIcon size="lg" icon={look.icon} hue={look.hue} />}
      rail={
        links.length > 0 && (
          <div className="pj-rail">
            <h2>Open</h2>
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    >
      <PageHeader
        eyebrow={
          <>
            <b>{p.name}</b>{" "}
            {p.command && <span className="cmd">{p.command}</span>}
          </>
        }
        title={extra?.headline ?? p.name}
        lede={extra?.lede ?? p.summary}
        toc={toc}
      >
        {links.length > 0 ? (
          <div className="cta">
            {links.map((l, n) => (
              <ButtonLink key={l.href} href={l.href} variant={n === 0 ? "primary" : "secondary"}>
                {l.label}
                <Icon name="ext" size={13} />
              </ButtonLink>
            ))}
            {related.length > 0 && (
              <span className="txt">
                <a className="tl" href={`#${SECTION.research.id}`}>
                  Research
                </a>
              </span>
            )}
          </div>
        ) : (
          <p className="pj-private">
            <Icon name="lock" size={14} />
            <span>
              This is private work, so there is no repository or live link to give. I’m happy to walk through it:{" "}
              <SmartLink className="lnk" href={mailto}>
                email me
              </SmartLink>
              .
            </span>
          </p>
        )}

        {extra?.decision && <Decision record={extra.decision} {...SECTION.decision} />}

        <Properties items={properties} />
      </PageHeader>

      <section aria-labelledby={SECTION.overview.id}>
        <SectionHeader {...SECTION.overview} />
        <Prose className={`mt-s4 pj-prose h-${look.hue}`}>{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
      </section>

      {showHow && (
        <section aria-labelledby={SECTION.how.id}>
          <SectionHeader {...SECTION.how} />
          <Prose className={`mt-s4 pj-prose h-${look.hue}`}>
            {body?.How ? <body.How /> : p.details.map((d) => <p key={d}>{d}</p>)}
          </Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader
            {...SECTION.numbers}
            count={numbers.length || undefined}
            more={numbers.length ? { label: "All numbers on the site", href: "/numbers/" } : undefined}
            note={
              numbers.length ? "Each one with where it comes from. If I can’t source a number, it isn’t here." : undefined
            }
          />
          {numbers.length > 0 ? (
            <Table ruled hover stack label={`Numbers for ${p.name}`}>
              <thead>
                <tr>
                  <th scope="col">
                    <Icon name="hash" size={13} />
                    Number
                  </th>
                  <th scope="col">
                    <Icon name="list" size={13} />
                    What it measures
                  </th>
                  <th scope="col">
                    <Icon name="link" size={13} />
                    Source
                  </th>
                </tr>
              </thead>
              <tbody>
                {numbers.map((r) => {
                  const out = sourceLink(r.source);
                  return (
                    <tr key={r.id} id={r.id}>
                      <th scope="row" className="num nm">
                        {r.value}
                      </th>
                      <td data-label="Measures">{r.label}</td>
                      <td data-label="Source" className="src">
                        {out ? (
                          <SmartLink className="lnk" href={out.href}>
                            {r.source}
                          </SmartLink>
                        ) : (
                          r.source
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <Note>{extra?.noNumbers}</Note>
          )}
        </section>
      )}

      {extra?.stack && (
        <section aria-labelledby={SECTION.stack.id}>
          <SectionHeader {...SECTION.stack} />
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
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby={SECTION.research.id}>
          <SectionHeader {...SECTION.research} count={related.length} />
          <Rows label="Related research">
            {related.map((e) => {
              const l = lookOfResearch(e.slug);
              return (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={e.abstract}
                  icon={<PageIcon icon={l.icon} hue={l.hue} />}
                >
                  <Chips>
                    <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>
                    <Chip hue={statusLook[e.status].hue} mark={statusLook[e.status].mark}>
                      {statusLabel[e.status]}
                    </Chip>
                    <Chip outline>{formatEntryDate(e)}</Chip>
                  </Chips>
                </Row>
              );
            })}
          </Rows>
        </section>
      )}

      <Backlinks path={href} />

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
