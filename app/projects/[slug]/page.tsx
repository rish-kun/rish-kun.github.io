import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { hueClass, lookOfProject, lookOfResearch } from "@/lib/kit/looks";
import { Chip, PageIcon, ProjectCover } from "@/components/kit";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, hasHow, stackOf } from "@/components/projects/extras";
import { Decision, LinkSheet, Numbers, Parts, linkIcon } from "@/components/projects/parts";
import {
  ButtonLink,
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
  return pageMetadata({
    title: p.name,
    description: p.summary,
    path: projectHref(p.slug),
    image: `${projectHref(p.slug)}og.png`,
  });
}

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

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

  // A project with a write-up but no "What it is" (the header already says it) skips it; extras.ts says which have no "How".
  const showOverview = body ? !!body.Overview : true;
  const showHow = hasHow(p);
  const showNumbers = numbers.length > 0 || !!extra?.noNumbers;
  // A private project can have nothing to list here: its `stack` then only says that it is solo and private.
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

  const privateChip = (
    <Chip outline icon="lock">
      Private
    </Chip>
  );

  return (
    <Page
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
      <ProjectCover slug={p.slug} label className="page-cover" />

      <div className="pj-head">
        <PageHeader
          icon={look.icon}
          hue={look.hue}
          stackEyebrow
          eyebrow={
            <>
              <span className="pj-eb">
                <b>{p.name}</b>
                {p.command && <code className="cmd">{p.command}</code>}
              </span>
              <i aria-hidden="true" />
              <span className="pj-eb">
                <span className="when">{when}</span>
                {isPrivate && privateChip}
              </span>
            </>
          }
          title={extra?.headline ?? p.name}
          lede={extra?.lede ?? p.summary}
          toc={toc}
        >
          {p.links.length > 0 && (
            <div className="cta">
              {p.links.map((l, n) => (
                <ButtonLink
                  key={l.href}
                  href={l.href}
                  variant={n === 0 ? "primary" : "secondary"}
                  icon={linkIcon(l.href)}
                >
                  {l.label}
                </ButtonLink>
              ))}
            </div>
          )}
          {extra?.decision && <Decision record={extra.decision} />}
          {/* Date, areas and source sit below the opening. The rail shows the same facts on wide screens, so this strip is for narrow ones. */}
          <div className="pj-props">
            <Properties
              items={[
                { label: "When", value: <span className="num">{when}</span> },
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

      {showOverview && (
        <section aria-labelledby={SECTION.overview.id}>
          <SectionHeader {...SECTION.overview} />
          <Prose className="mt-s4">{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
        </section>
      )}

      {showHow && (
        <section aria-labelledby={SECTION.how.id}>
          <SectionHeader {...SECTION.how} />
          {/* The hue class lets the step numbers and the figures in the write-up draw in the project's own colour. */}
          <Prose className={`mt-s4 ${hueClass(look.hue)}`}>
            {body?.How ? <body.How /> : p.details.map((d) => <p key={d}>{d}</p>)}
          </Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader {...SECTION.numbers} />
          {numbers.length > 0 ? <Numbers label={`Numbers for ${p.name}`} rows={numbers} /> : <Note>{extra?.noNumbers}</Note>}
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
                    {s.path && <small className="pj-path">{s.path}</small>}
                  </>
                ),
              }))}
            />
          ) : (
            <div className="pj-stack">
              <Tags items={stack} label="Stack" />
            </div>
          )}
        </section>
      )}

      <section aria-labelledby={SECTION.links.id}>
        <SectionHeader {...SECTION.links} />
        {p.links.length > 0 ? (
          <LinkSheet links={p.links} label={`Links for ${p.name}`} />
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
          <Rows label="Related research">
            {related.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
                icon={<PageIcon {...lookOfResearch(e.slug)} size="md" />}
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
