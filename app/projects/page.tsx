import type { Metadata } from "next";
import MoreProjects from "@/components/MoreProjects";
import { PointList, ProjectLinks, StackList } from "@/components/ProjectParts";
import { CacheFigure, TrackerFigure } from "@/components/Figures";
import OpenDetailsFromHash from "@/components/HashTarget";
import { config } from "@/config";

const FIGURES: Record<string, React.ReactNode> = {
  "claude-tracker": <TrackerFigure />,
  "semantic-cache": <CacheFigure />,
};

const FIGURE_CAPTIONS: Record<string, string> = {
  "claude-tracker": "What crosses the machine boundary: usage metadata only.",
  "semantic-cache": "Lookup path: exact match, then vector scan, then the LLM API.",
};

export const metadata: Metadata = {
  title: `Projects — ${config.fullName}`,
  description: config.projectsIntro,
};

export default function Projects() {
  return (
    <div className="container-site py-12 sm:py-16">
      <OpenDetailsFromHash />
      <header className="max-w-prose">
        <h1 className="text-h1 font-bold tracking-tight">Projects</h1>
        <p className="mt-3 text-lead">{config.projectsIntro}</p>
      </header>

      <section aria-labelledby="featured-heading" className="mt-12">
        <h2 id="featured-heading" className="label">
          Featured
        </h2>

        <div className="mt-4 flex flex-col gap-5">
          {config.featuredProjects.map((project, index) => (
            <article
              key={project.slug}
              id={project.slug}
              aria-labelledby={`${project.slug}-title`}
              className="scroll-mt-6 rounded-xl border border-line-strong bg-surface p-5 sm:p-8"
            >
              <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                <div>
                  <p className="text-meta text-muted tabular-nums">
                    {String(index + 1).padStart(2, "0")} · {project.year}
                  </p>
                  <h3
                    id={`${project.slug}-title`}
                    className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-h2 font-bold tracking-tight"
                  >
                    {project.title}
                    {project.alias && <code className="text-sm font-normal">{project.alias}</code>}
                  </h3>
                  <p className="mt-3 text-lead text-ink">{project.summary}</p>
                </div>

                <div className="flex flex-col gap-4 lg:pt-7">
                  {project.proof && (
                    <p className="border-l-2 border-accent pl-3 font-semibold text-ink">
                      {project.proof}
                    </p>
                  )}
                  <ProjectLinks project={project} />
                  <StackList items={project.stack} />
                </div>
              </div>

              <details className="group mt-6 border-t border-line pt-2">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent-ink [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden
                    className="inline-block h-2 w-2 -translate-y-px rotate-45 border-b-2 border-r-2 border-current transition-transform group-open:translate-y-0.5 group-open:-rotate-[135deg]"
                  />
                  <span className="underline decoration-accent/40 underline-offset-4">
                    How it works
                  </span>
                  <span className="sr-only">: {project.title}</span>
                </summary>
                <div className="grid gap-x-12 gap-y-8 pb-1 pt-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
                  <figure>
                    {FIGURES[project.slug]}
                    <figcaption className="mt-3 text-meta text-muted">
                      {FIGURE_CAPTIONS[project.slug]}
                    </figcaption>
                  </figure>
                  <PointList points={project.points} />
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-h2 font-bold tracking-tight">
          More work
        </h2>
        <p className="mt-2 max-w-prose">
          Production systems, agents, and apps. Work for the university and other private
          repositories is described here without links.
        </p>
        <div className="mt-6">
          <MoreProjects projects={config.moreProjects} />
        </div>
      </section>
    </div>
  );
}
