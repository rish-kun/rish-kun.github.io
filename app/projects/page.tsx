import type { Metadata } from "next";
import MoreProjects from "@/components/MoreProjects";
import { PointList, ProjectLinks, StackList } from "@/components/ProjectParts";
import { config } from "@/config";

export const metadata: Metadata = {
  title: `Projects — ${config.fullName}`,
  description: config.projectsIntro,
};

export default function Projects() {
  return (
    <div className="container-site py-12 sm:py-16">
      <header className="max-w-prose">
        <h1 className="text-h1 font-bold tracking-tight">Projects</h1>
        <p className="mt-3 text-lead">{config.projectsIntro}</p>
      </header>

      <section aria-labelledby="featured-heading" className="mt-12">
        <h2 id="featured-heading" className="label">
          Featured
        </h2>

        <div className="mt-4 flex flex-col gap-6">
          {config.featuredProjects.map((project, index) => (
            <article
              key={project.slug}
              id={project.slug}
              aria-labelledby={`${project.slug}-title`}
              className="grid gap-x-12 gap-y-8 rounded-xl border border-line-strong bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <div className="flex flex-col gap-5">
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
                </div>
                <p className="text-lead text-ink">{project.summary}</p>
                <StackList items={project.stack} />
                <ProjectLinks project={project} />
              </div>

              <div>
                <h4 className="label mb-4">How it works</h4>
                <PointList points={project.points} />
              </div>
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
