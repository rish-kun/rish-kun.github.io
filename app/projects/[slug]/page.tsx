import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivityStrip, DataTable, ProjectPager, Steps, projectVisuals } from "@/components/projects";
import { ArrowLink, Button, FigureStrip, MetaList, PageHeader, Prose, Section } from "@/components/ui";
import { allProjects, getProject, projects } from "@/content/projects";
import { getResearch, researchNo, researchStatusLabel } from "@/content/research";
import { bundledTimeline } from "@/content/timeline";
import type { ProjectKind } from "@/content/types";
import { pageMeta } from "@/lib/meta";
import { activityFor, exportDate } from "@/lib/timeline";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMeta({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}/`,
    image: `/og/${project.slug}.png`,
    type: "article",
  });
}

const kindLabel: Record<ProjectKind, string> = {
  systems: "Systems",
  tools: "Developer tool",
  agents: "AI agent",
  campus: "Campus system",
};

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const isPrivate = project.visibility === "private";
  const visuals = projectVisuals[project.slug] ?? {};
  const Specimen = visuals.specimen;
  const Diagram = visuals.diagram;
  const research = (project.research ?? []).map(getResearch).filter((e) => e !== undefined);
  const activity = project.timeline ? activityFor(bundledTimeline, project.timeline) : null;
  const tables = project.tables ?? [];

  const position = allProjects.findIndex((p) => p.slug === project.slug);
  const prev = allProjects[position - 1];
  const next = allProjects[position + 1];

  const facts = [
    { label: "Year", value: project.year },
    { label: "Kind", value: kindLabel[project.kind] },
    ...(project.role ? [{ label: "Role", value: project.role }] : []),
    { label: "Code", value: isPrivate ? "Private" : "Public" },
  ];

  return (
    <article>
      <PageHeader
        eyebrow={
          <>
            <b className="font-semibold text-ink">Projects</b> · {project.year}
            {isPrivate ? " · Private" : ""}
          </>
        }
        title={
          <span className="flex flex-wrap items-baseline gap-x-4">
            {project.name}
            {project.alias ? <code className="t-mono text-[14px] tracking-normal">{project.alias}</code> : null}
          </span>
        }
        lede={project.summary}
        aside={
          <dl className="grid max-w-[220px] grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-rule pt-3 text-[13px] leading-5">
            {facts.map((f) => (
              <div key={f.label} className="contents">
                <dt className="text-ink-3">{f.label}</dt>
                <dd className="text-ink-2">{f.value}</dd>
              </div>
            ))}
          </dl>
        }
      >
        {project.links.length ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.links.map((l, i) => (
              <Button key={l.href} href={l.href} variant={i === 0 ? "primary" : "secondary"} mark="↗">
                {l.label}
              </Button>
            ))}
          </div>
        ) : project.note ? (
          <p className="t-small mt-6">{project.note}</p>
        ) : null}
      </PageHeader>

      {Specimen ? <Specimen /> : null}

      {project.story?.length ? (
        <Section id="what" label="What and why">
          <Prose size="read">
            {project.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Prose>
        </Section>
      ) : null}

      <Section id="how" label="How it works">
        {Diagram ? (
          <div className="mb-10 md:mb-12">
            <Diagram />
          </div>
        ) : null}
        <Steps items={project.details} titles={project.detailTitles} />
      </Section>

      {project.figures?.length || tables.length ? (
        <Section id="numbers" label="Numbers" aside="Each figure comes from the README, the benchmark reports or my resume, with its conditions.">
          {project.figures?.length ? <FigureStrip figures={project.figures} /> : null}
          {tables.length ? (
            <div className={project.figures?.length ? "mt-12 space-y-12" : "space-y-12"}>
              {tables.map((t, i) => (
                <DataTable key={t.caption} table={t} n={i + 1} />
              ))}
            </div>
          ) : null}
        </Section>
      ) : null}

      <Section id="details" label="Details">
        <MetaList
          items={[
            {
              label: "Stack",
              value: <span className="font-mono text-[13px] leading-6 text-ink-2">{project.stack.join(" · ")}</span>,
            },
            ...(activity
              ? [{ label: "Commits", value: <ActivityStrip activity={activity} asOf={exportDate(bundledTimeline.generatedAt)} /> }]
              : []),
            ...(research.length
              ? [
                  {
                    label: "Research",
                    value: (
                      <ul role="list" className="space-y-1">
                        {research.map((e) => (
                          <li key={e.slug}>
                            <ArrowLink href={`/research/${e.slug}/`} className="text-[15px] text-ink">
                              {researchNo(e.number)} · {e.title}
                            </ArrowLink>
                            <span className="t-small ml-3">{researchStatusLabel[e.status].label}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  },
                ]
              : []),
            {
              label: "Links",
              value: project.links.length ? (
                <ul role="list" className="flex flex-wrap gap-x-6 gap-y-1">
                  {project.links.map((l) => (
                    <li key={l.href}>
                      <ArrowLink href={l.href} mark="↗" className="text-[15px]">
                        {l.label}
                      </ArrowLink>
                    </li>
                  ))}
                </ul>
              ) : (
                (project.note ?? "No public links.")
              ),
            },
          ]}
        />
      </Section>

      <ProjectPager prev={prev} next={next} />
    </article>
  );
}
