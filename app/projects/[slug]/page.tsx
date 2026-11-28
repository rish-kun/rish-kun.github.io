import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { Fragment } from "react";
import { getProject, projects } from "@/content/projects";
import { getProjectDetail } from "@/content/project-details";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";
import {
  Dateline,
  DefTable,
  Facts,
  Grid,
  MoreLink,
  NoteList,
  PageHeader,
  PrivateMark,
  Prose,
  QuietLink,
  RichText,
  Section,
  Stats,
  TextLink,
  Wrap,
} from "@/components/ui";
import { projectDiagrams, projectFigures } from "@/components/figures";
import { projectCards } from "@/components/projects/cards";
import { DataTable, Listing, Mechanisms, Pager } from "@/components/projects/parts";
import { Stage } from "@/components/projects/Stage";
import s from "@/components/projects/projects.module.css";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** A project gets its own share image when public/og/projects/<slug>.png exists. */
const ogImage = (slug: string) =>
  existsSync(join(process.cwd(), "public", "og", "projects", `${slug}.png`)) ? `/og/projects/${slug}.png` : "/og/projects.png";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  const url = `/projects/${p.slug}/`;
  const image = ogImage(p.slug);
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: {
      title: `${p.title} — ${site.name}`,
      description: p.summary,
      url,
      type: "article",
      siteName: site.name,
      locale: "en",
      images: [{ url: image, width: 1200, height: 630, alt: `${p.title} — ${p.kind}, ${p.year}` }],
    },
    twitter: { card: "summary_large_image", title: `${p.title} — ${site.name}`, description: p.summary, images: [image] },
  };
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  const detail = getProjectDetail(p.slug);
  const isPrivate = p.visibility === "private";
  const i = projects.findIndex((x) => x.slug === p.slug);
  const related = research.filter((r) => r.project === p.slug);

  const card = projectCards[p.slug];
  const Diagram = projectDiagrams[p.slug];
  const Chart = projectFigures[p.slug];
  const tables = detail?.tables ?? [];

  // Figures are numbered in the order they appear on the page.
  let fig = 0;
  const nextFig = () => `Fig. ${++fig}`;
  const stageLabel = card ? nextFig() : "";
  const diagramLabel = Diagram ? nextFig() : "";
  const chartLabel = Chart ? nextFig() : "";

  const hasNumbers = p.stats.length > 0 || tables.length > 0 || Boolean(Chart) || Boolean(detail?.listing);
  const numbers = ["01", "02", "03"];
  const next = () => numbers.shift() as string;

  const overview = detail?.overview ?? [p.deck];
  const notePrefix = "note";

  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Projects", href: "/projects/" }, { label: p.title }]}
        right={`${p.kind} · ${p.year}`}
      />
      <PageHeader
        kicker={
          <>
            {p.kind}, {p.year}
          </>
        }
        title={p.title}
        standfirst={
          <p>
            <RichText>{p.deck}</RichText>
          </p>
        }
      >
        <div className={s.links}>
          {p.links.map((l) => (
            <TextLink key={l.href} href={l.href}>
              {l.label}
            </TextLink>
          ))}
          {isPrivate ? <PrivateMark /> : null}
          {isPrivate ? <span className="text-ink-3">Private repository, so no public link.</span> : null}
        </div>
      </PageHeader>

      {card ? (
        <Wrap className={s.stageWrap}>
          <figure>
            <Stage points={card.points}>
              <card.Card />
            </Stage>
            <figcaption className="fig-caption">
              <b>{stageLabel}</b>
              <RichText>{card.caption}</RichText>
            </figcaption>
          </figure>
        </Wrap>
      ) : null}

      {/* The piece: facts in the margin, the what and why in the measure, evidence notes beside it. */}
      <Wrap>
        <Grid className="gap-y-10 pb-14 md:pb-22">
          <aside className="col-margin max-md:order-last" aria-label="At a glance">
            <Facts
              className="md:max-w-[220px]"
              items={[
                { label: "Year", value: p.year },
                { label: "Kind", value: p.kind },
                ...(detail?.role ? [{ label: "Role", value: detail.role }] : []),
                { label: "Strand", value: p.strands.join(" · ") },
                ...(detail?.status ? [{ label: "Status", value: detail.status }] : []),
                {
                  label: "Source",
                  value: isPrivate ? (
                    "Private repository"
                  ) : (
                    <>
                      {p.links.map((l, k) => (
                        <Fragment key={l.href}>
                          {k > 0 ? " · " : null}
                          <QuietLink href={l.href}>{l.label}</QuietLink>
                        </Fragment>
                      ))}
                    </>
                  ),
                },
              ]}
            />
          </aside>

          <Prose className="col-text">
            <h2 className="sr-only">Overview</h2>
            {overview.map((para, k) => (
              <p key={k}>
                <RichText notePrefix={notePrefix}>{para}</RichText>
              </p>
            ))}
          </Prose>

          <div className="col-aside self-start">
            {detail?.notes && detail.notes.length > 0 ? (
              <NoteList notes={detail.notes} prefix={notePrefix} aside />
            ) : p.stats.length > 0 ? (
              <Stats items={p.stats} className="lg:flex-col lg:border-l lg:border-rule lg:pl-gap" />
            ) : null}
          </div>
        </Grid>
      </Wrap>

      <Section
        id="how"
        number={next()}
        title="How it works"
        note={p.how.length > 1 ? `In ${p.how.length} parts.` : undefined}
      >
        {Diagram ? <Diagram label={diagramLabel} className="mb-12" /> : null}
        <Mechanisms how={p.how} steps={detail?.steps} />
      </Section>

      {hasNumbers ? (
        <Section id="numbers" number={next()} title="Numbers" note="Measured or counted, not projected.">
          {p.stats.length > 0 ? (
            <div className={s.block}>
              <Stats items={p.stats} className="gap-x-10" />
            </div>
          ) : null}
          {Chart ? (
            <div className={s.block}>
              <Chart label={chartLabel} className="max-w-[640px]" />
            </div>
          ) : null}
          {tables.map((t, k) => (
            <div key={t.title} className={s.block}>
              <DataTable table={t} label={`Table ${k + 1}`} />
            </div>
          ))}
          {detail?.listing ? (
            <div className={s.block}>
              <Listing listing={detail.listing} label="Listing 1" />
            </div>
          ) : null}
        </Section>
      ) : null}

      <Section id="stack" number={next()} title="Stack and links">
        <DefTable
          items={[
            {
              term: "Stack",
              desc: p.stack.map((item, k) => (
                <Fragment key={item}>
                  <span className="whitespace-nowrap">
                    {item}
                    {k < p.stack.length - 1 ? " ·" : ""}
                  </span>{" "}
                </Fragment>
              )),
            },
            {
              term: "Links",
              desc: isPrivate ? (
                "None. The repository is private."
              ) : (
                <span className="flex flex-wrap gap-x-5 gap-y-1">
                  {p.links.map((l) => (
                    <TextLink key={l.href} href={l.href}>
                      {l.label}
                    </TextLink>
                  ))}
                </span>
              ),
            },
            ...(related.length > 0
              ? [
                  {
                    term: "Research",
                    desc: (
                      <span className="flex flex-col items-start gap-y-1">
                        {related.map((r) => (
                          <TextLink key={r.slug} href={researchHref(r.slug)}>
                            {r.title}
                          </TextLink>
                        ))}
                      </span>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </Section>

      <Section id="more" title="More projects" more={{ label: "All projects", href: "/projects/" }}>
        <Pager prev={projects[i - 1]} next={projects[i + 1]} />
      </Section>
    </>
  );
}
