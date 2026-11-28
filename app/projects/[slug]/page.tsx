import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { commitMonths } from "@/content/commits";
import { experience, formatRange } from "@/content/experience";
import { getProjectDetail } from "@/content/project-details";
import { areaLabels, getProject, projects } from "@/content/projects";
import { getResearch } from "@/content/research";
import {
  Button,
  DefList,
  Dotted,
  Meta,
  PageHeader,
  Prose,
  Row,
  Rows,
  Section,
  SectionHeader,
  TextLink,
  Wrap,
} from "@/components/ui";
import { ResearchRow } from "@/components/rows";
import { stills } from "@/components/stills";
import { normaliseMonths, projectActivity } from "@/components/projects/commits";
import { extras } from "@/components/projects/extras";
import { pageMeta } from "@/components/projects/metadata";
import { Activity, Block, Numbers, Pager, Visibility } from "@/components/projects/Parts";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return pageMeta({
    title: p.name,
    description: p.summary,
    path: `/projects/${p.slug}/`,
    image: `/og/${p.slug}.png`,
    type: "article",
  });
}

const months = normaliseMonths(commitMonths);

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();

  const detail = getProjectDetail(p.slug);
  const StillFor = stills[p.slug];
  const Extras = extras[p.slug];
  const role = experience.find((r) => r.project === p.slug);
  const entry = p.research ? getResearch(p.research) : undefined;
  const activity = projectActivity(months, detail.timeline);
  const index = projects.findIndex((x) => x.slug === p.slug);

  const facts = [
    { label: "Year", value: p.year },
    { label: "Area", value: areaLabels[p.area] },
    ...(role
      ? [{ label: "Role", value: `${role.org}, ${formatRange(role)}` }]
      : detail.role
        ? [{ label: "Role", value: detail.role }]
        : []),
    ...(detail.status ? [{ label: "Status", value: detail.status }] : []),
    { label: "Source", value: <Visibility project={p} /> },
  ];

  return (
    <article>
      <PageHeader
        label={`Projects · ${areaLabels[p.area]} · ${p.year}`}
        lead={p.name}
        rest={p.alias && p.flagship ? `(${p.alias})` : undefined}
        lede={p.summary}
      >
        {p.links.length > 0 ? (
          <div className="actions">
            {p.links.map((l, i) => (
              <Button key={l.href} href={l.href} variant={i === 0 ? "solid" : "ghost"} arrow="out">
                {l.label}
              </Button>
            ))}
          </div>
        ) : (
          <Visibility project={p} />
        )}
      </PageHeader>

      {StillFor ? (
        <Wrap>
          <figure className="pj-still reveal">
            <StillFor />
            <figcaption className="meta">How it works, in one frame.</figcaption>
          </figure>
        </Wrap>
      ) : null}

      <Wrap className="pj-overview">
        <Block
          label="What it is"
          as="h2"
          aside={
            <dl className="pj-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          }
        >
          <Prose>{(detail.intro ?? [p.summary]).map((t) => <p key={t}>{t}</p>)}</Prose>
        </Block>
      </Wrap>

      {p.numbers.length > 0 ? (
        <Section labelledBy="numbers-h" flush>
          <h2 id="numbers-h" className="sr-only">
            In numbers
          </h2>
          <Numbers items={p.numbers} />
        </Section>
      ) : null}

      <Section labelledBy="how-h" flush>
        <SectionHeader
          id="how-h"
          label="How it works"
          lead={p.how.length > 1 ? `How it works, in ${p.how.length} parts.` : "How it works."}
        />
        <Rows>
          {p.how.map((step, i) => (
            <Row key={step} meta={<Meta>{String(i + 1).padStart(2, "0")}</Meta>} className="pj-step">
              {detail.steps?.[i] ? <h3>{detail.steps[i]}</h3> : null}
              <p>{step}</p>
            </Row>
          ))}
        </Rows>
      </Section>

      {Extras ? <Extras /> : null}

      <Section labelledBy="built-h" flush>
        <SectionHeader id="built-h" label="Built with" lead="Stack, links and activity." />
        <DefList
          items={[
            { label: "Stack", value: <Dotted items={p.stack} /> },
            {
              label: "Links",
              value:
                p.links.length > 0 ? (
                  <span className="pj-links">
                    {p.links.map((l) => (
                      <TextLink key={l.href} href={l.href}>
                        {l.label}
                      </TextLink>
                    ))}
                  </span>
                ) : (
                  "Private repository. There is no public link."
                ),
            },
            ...(activity ? [{ label: "Commits", value: <Activity activity={activity} /> }] : []),
            ...(role
              ? [
                  {
                    label: "Role",
                    value: (
                      <>
                        {role.title}, {role.org}. <TextLink href="/about/#experience">Experience on About</TextLink>
                      </>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </Section>

      {entry ? (
        <Section labelledBy="research-h" flush>
          <SectionHeader id="research-h" label="Research" lead="The write-up." />
          <Rows>
            <ResearchRow entry={entry} />
          </Rows>
        </Section>
      ) : null}

      <Wrap>
        <Pager prev={projects[index - 1]} next={projects[index + 1]} />
      </Wrap>
    </article>
  );
}
