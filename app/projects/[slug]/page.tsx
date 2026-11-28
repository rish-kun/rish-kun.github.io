import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, numberId } from "@/components/projects/extras";
import { Decision, Parts, Sources, Stats, WhenTag } from "@/components/projects/parts";
import { inProgress, projectWhen, shown } from "@/components/projects/when";
import {
  ButtonLink,
  Fact,
  Kind,
  Note,
  Page,
  PageHeader,
  Pager,
  Properties,
  Prose,
  Row,
  Rows,
  SectionHeader,
  SmartLink,
  StatusBadge,
  Table,
  Tags,
  TextLink,
  type BadgeTone,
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

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const numbers = shown(allNumbers(p));
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const isPrivate = p.visibility === "private";
  const when = projectWhen(p);
  const building = inProgress(p);
  // A flagship opens with its decision record; any other project with its first sourced number.
  const outcome = extra?.decision ? [] : numbers.slice(0, 1);
  const whenTag = <WhenTag when={when} />;

  // A project with a write-up but no "How" (too little is public) skips the section.
  const showHow = body ? !!body.How : p.details.length > 0;
  const showNumbers = numbers.length > 0 || !!extra?.noNumbers;

  const toc: TocItem[] = [
    SECTION.overview,
    ...(showHow ? [SECTION.how] : []),
    ...(showNumbers ? [SECTION.numbers] : []),
    SECTION.stack,
    SECTION.links,
    ...(related.length ? [SECTION.research] : []),
  ];

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  return (
    <Page
      toc={toc}
      facts={{
        title: "Project",
        items: [
          { label: "When", value: whenTag },
          { label: "Areas", value: p.areas.join(", ") },
          ...(extra?.context ? [extra.context] : []),
          { label: "Source", value: isPrivate ? "Private" : "Public" },
          ...(when.changelog
            ? [{ label: "Changelog", value: <TextLink href={when.changelog}>{when.label}</TextLink> }]
            : []),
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
              <TextLink href="/projects/">Projects</TextLink>
              <i aria-hidden="true" />
              <b>{p.name}</b>
              {p.command && <span className="cmd">{p.command}</span>}
              {building && <StatusBadge tone="progress">In progress</StatusBadge>}
              {isPrivate && <StatusBadge tone="ring">Private</StatusBadge>}
            </>
          }
          title={extra?.headline ?? p.name}
          lede={extra?.lede ?? p.summary}
          toc={toc}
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
          {extra?.decision && <Decision record={extra.decision} numbers={numbers} />}
          {outcome.length > 0 && (
            <div className="pj-out">
              <Stats items={outcome} label="One number from this project" />
              <Sources sources={outcome.map((m) => m.source)} />
            </div>
          )}
          {/* Date, areas and source come after the opening. The rail shows the same facts on wide screens, so this strip is for narrow ones. */}
          <div className="pj-props">
            <Properties
              items={[
                { label: "When", value: whenTag },
                { label: "Areas", value: p.areas.join(", ") },
                extra?.context ?? { label: "Kind", value: p.short },
                {
                  label: "Source",
                  value: isPrivate ? (
                    <StatusBadge tone="ring">Private</StatusBadge>
                  ) : (
                    <StatusBadge tone="ok">Public</StatusBadge>
                  ),
                },
              ]}
            />
          </div>
        </PageHeader>
      </div>

      <section aria-labelledby={SECTION.overview.id}>
        <SectionHeader {...SECTION.overview} />
        <Prose className="mt-s4">{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
      </section>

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
          <SectionHeader
            {...SECTION.numbers}
            note={numbers.length ? "Each one with where it comes from. If I can’t source a number, it isn’t here." : undefined}
          />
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
                      <Fact source={m.source}>{m.value}</Fact>
                    </th>
                    <td>
                      <span className="pj-what">{m.label}</span>
                      <small className="pj-src">
                        <span>src</span> {m.source}
                      </small>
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
            This is private work, so there is no repository or live link to give. I’m happy to walk through it:{" "}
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
          <Rows label="Related research">
            {related.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
                title={e.title}
                summary={e.abstract}
                meta={
                  <>
                    <Kind>{typeLabel[e.type]}</Kind>
                    <span className="when">{formatEntryDate(e)}</span>
                    <StatusBadge tone={statusTone[e.status]}>{statusLabel[e.status]}</StatusBadge>
                  </>
                }
              />
            ))}
          </Rows>
        </section>
      )}

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name }}
        next={next && { href: projectHref(next.slug), title: next.name }}
      />
    </Page>
  );
}
