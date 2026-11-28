import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel } from "@/content/research";
import { mailto } from "@/content/site";
import { projectNo, researchNo } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import { bodies } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra } from "@/components/projects/extras";
import { Decision, LinkLines, NumberList, Parts } from "@/components/projects/parts";
import {
  ButtonLink,
  Line,
  Lines,
  Note,
  Page,
  PageHeader,
  Pager,
  Properties,
  Prose,
  SectionHeader,
  SmartLink,
  StatusBadge,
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
  return pageMetadata({
    title: p.name,
    description: p.summary,
    path: projectHref(p.slug),
    image: `${projectHref(p.slug)}og.png`,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug];
  const numbers = allNumbers(p);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const isPrivate = p.visibility === "private";
  const when = extra?.when ?? p.year;
  const no = projectNo(p.slug);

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
  /** Section id → its address, e.g. "how-it-works" → "1.1.2". Same order as the headings below. */
  const sectionNo = Object.fromEntries(toc.map((s, i) => [s.id, `${no}.${i + 1}`]));

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  const source = isPrivate ? (
    <StatusBadge tone="ring">Private</StatusBadge>
  ) : (
    <StatusBadge tone="ok">Public source</StatusBadge>
  );

  return (
    <Page
      toc={toc}
      facts={{
        title: "Spec sheet",
        items: [
          { label: "When", value: when },
          { label: "Areas", value: p.areas.join(", ") },
          ...(extra?.context ? [extra.context] : []),
          { label: "Source", value: isPrivate ? "Private. Described here, not linked." : "Public" },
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
          ...(related.length
            ? [
                {
                  label: "Research",
                  value: (
                    <span className="pj-rail-links">
                      {related.map((e) => (
                        <TextLink key={e.slug} href={researchHref(e.slug)}>
                          {researchNo(e.slug)} {e.navTitle ?? e.title}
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
              {p.command && (
                <>
                  <i aria-hidden="true" />
                  <span className="cmd">{p.command}</span>
                </>
              )}
              <i aria-hidden="true" />
              {source}
            </>
          }
          title={extra?.headline ?? p.name}
          lede={extra?.opening ?? extra?.lede ?? p.summary}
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

          {extra?.decision && <Decision record={extra.decision} sections={sectionNo} />}

          {/* When, areas and source are in the margin's spec sheet. Where the margin folds, they are printed once here. */}
          <div className="pj-props only-narrow">
            <Properties
              items={[
                { label: "When", value: <span className="num">{when}</span> },
                { label: "Areas", value: p.areas.join(", ") },
                extra?.context ?? { label: "Kind", value: p.short },
                { label: "Source", value: isPrivate ? "Private" : "Public" },
              ]}
            />
          </div>
        </PageHeader>
      </div>

      <section aria-labelledby={SECTION.overview.id}>
        <SectionHeader {...SECTION.overview} />
        <Prose>{body?.Overview ? <body.Overview /> : <p>{p.summary}</p>}</Prose>
      </section>

      {showHow && (
        <section aria-labelledby={SECTION.how.id}>
          <SectionHeader {...SECTION.how} />
          <Prose>{body?.How ? <body.How /> : p.details.map((d) => <p key={d}>{d}</p>)}</Prose>
        </section>
      )}

      {showNumbers && (
        <section aria-labelledby={SECTION.numbers.id}>
          <SectionHeader
            {...SECTION.numbers}
            note={
              numbers.length
                ? "Each one with where it comes from. If I can’t source a number, it isn’t here."
                : undefined
            }
          />
          {numbers.length > 0 ? <NumberList items={numbers} slug={p.slug} /> : <Note>{extra?.noNumbers}</Note>}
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
                  {s.path && <small className="src">{s.path}</small>}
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
          <LinkLines links={p.links} label={`Links for ${p.name}`} />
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
          <Lines label="Related research">
            {related.map((e) => (
              <Line
                key={e.slug}
                no={researchNo(e.slug)}
                title={e.navTitle ?? e.title}
                href={researchHref(e.slug)}
                tail={`${typeLabel[e.type]}, ${statusLabel[e.status].toLowerCase()}`}
                sub={e.abstract}
              />
            ))}
          </Lines>
        </section>
      )}

      <Pager
        prev={prev && { href: projectHref(prev.slug), title: prev.name, label: `Previous, ${projectNo(prev.slug)}` }}
        next={next && { href: projectHref(next.slug), title: next.name, label: `Next, ${projectNo(next.slug)}` }}
      />
    </Page>
  );
}
