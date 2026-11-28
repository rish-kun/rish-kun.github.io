import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pulse } from "@/components/site/Pulse";
import {
  ArrowLink,
  BackLink,
  Evidence,
  Facts,
  LinkList,
  Measure,
  NoteRef,
  Noted,
  PageHeader,
  Prose,
  Quiet,
  Row,
  Rows,
  Section,
  StatusDot,
  Tags,
  TextLink,
  Wide,
} from "@/components/ui";
import { withCode } from "@/components/projects/Inline";
import { NoNumbers, Numbers } from "@/components/projects/Numbers";
import { extras } from "@/components/projects/extras";
import { pageMeta } from "@/components/projects/meta";
import { projectPulse } from "@/components/projects/project-activity";
import { getProject, nowrapYear, projectMeta, projects } from "@/content/projects";
import { research } from "@/content/research";
import { yearOf } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMeta({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}/`,
    og: project.slug,
    imageAlt: `${project.name}: ${project.blurb}`,
  });
}

export default async function ProjectPage({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const more = extras[project.slug] ?? {};
  const isPrivate = project.visibility === "private";
  const repo = project.links.find((l) => l.label === "GitHub");
  const pulse = projectPulse(more.timeline);
  const related = research.filter((e) => e.meta.project === project.slug);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  const numbers = [...(project.numbers ?? []), ...(more.moreNumbers ?? [])];
  if (numbers.length === 0 && project.evidence.value !== "—") {
    numbers.push([project.evidence.value, project.evidence.caption]);
  }

  const facts = [
    { key: "Year", value: nowrapYear(project.year) },
    { key: "Kind", value: project.kind },
    { key: "Code", value: isPrivate ? "Private" : "Public" },
    ...(project.alias ? [{ key: "Binary", value: project.alias }] : []),
    ...(more.facts ?? []),
  ];

  let noteCount = 0;

  return (
    <>
      <PageHeader
        margin={<BackLink href="/projects/">Projects</BackLink>}
        title={
          more.tagline ? (
            <>
              {project.name} <Quiet>{more.tagline}</Quiet>
            </>
          ) : (
            project.name
          )
        }
        aside={
          <>
            <p>
              <Evidence {...project.evidence} />
            </p>
            {pulse ? (
              <div className="lg:mt-8">
                <Pulse months={pulse} />
                <p className="mono mt-2 text-ink-3">
                  {more.timelineNote ? `${more.timelineNote} · ` : null}
                  <ArrowLink href="/projects/#activity">Timeline</ArrowLink>
                </p>
              </div>
            ) : null}
          </>
        }
      >
        {more.intro ? more.intro.map((para, n) => <p key={n}>{para}</p>) : <p>{project.summary}</p>}
        {project.links.length > 0 ? (
          <LinkList>
            {project.links.map((l) => (
              <TextLink key={l.href} href={l.href}>
                {l.label}
              </TextLink>
            ))}
          </LinkList>
        ) : (
          <p className="mono text-ink-3">Private repository · no public link</p>
        )}
      </PageHeader>

      <Section label="Facts" i={3}>
        <Measure>
          <Facts items={facts} />
          <Tags items={project.stack} className="mt-4" />
        </Measure>
      </Section>

      <Section label="How it works" i={4}>
        {more.Diagram ? <more.Diagram /> : null}
        <Measure className={more.Diagram ? "mt-10" : undefined}>
          <Prose quiet>
            {more.Diagram ? <h3>In detail</h3> : null}
            {project.how.map((para, n) => {
              const note = more.notes?.[n];
              if (!note) return <p key={n}>{withCode(para)}</p>;
              noteCount += 1;
              return (
                <Noted key={n} n={noteCount} note={note}>
                  {withCode(para)}
                  <NoteRef n={noteCount} />
                </Noted>
              );
            })}
          </Prose>
        </Measure>
      </Section>

      <Section label="Numbers">
        <Measure>
          {numbers.length > 0 ? (
            <Numbers items={numbers} />
          ) : (
            <NoNumbers>No results are public yet, so I claim no numbers here.</NoNumbers>
          )}
          {more.NumbersExtra ? <more.NumbersExtra /> : null}
          {numbers.length > 0 ? (
            <p className="mt-4 text-pretty text-small text-ink-3">
              {more.source ??
                (repo ? (
                  <>
                    Source: the <TextLink href={repo.href}>{project.name} README</TextLink>.
                  </>
                ) : (
                  <>
                    Source: <TextLink href="/resume.pdf">my resume</TextLink>.
                  </>
                ))}
            </p>
          ) : null}
        </Measure>
      </Section>

      {related.length > 0 ? (
        <Section label="Research" sub={<ArrowLink href="/research/">All entries</ArrowLink>}>
          <Wide>
            <Rows>
              {related.map(({ meta }) => (
                <Row
                  key={meta.slug}
                  href={`/research/${meta.slug}/`}
                  title={meta.title}
                  desc={meta.summary}
                  meta={
                    <>
                      <StatusDot filled={meta.hasResults} />
                      {meta.type} · {meta.status} · {yearOf(meta.date)}
                    </>
                  }
                  aside={<Evidence {...meta.evidence} />}
                />
              ))}
            </Rows>
          </Wide>
        </Section>
      ) : null}

      <Section label="Next" sub={<ArrowLink href="/projects/">All {projects.length} projects</ArrowLink>}>
        <Wide>
          <Rows>
            <Row
              href={`/projects/${next.slug}/`}
              title={next.name}
              desc={next.blurb}
              meta={projectMeta(next)}
              aside={<Evidence {...next.evidence} />}
            />
          </Rows>
        </Wide>
      </Section>
    </>
  );
}
