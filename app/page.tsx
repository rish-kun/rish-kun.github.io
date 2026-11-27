import Link from "next/link";
import Hero from "@/components/Hero";
import CommitTimeline from "@/components/CommitTimeline";
import { ProjectLinks, StackList } from "@/components/ProjectParts";
import { ArrowRightIcon } from "@/components/icons";
import { config } from "@/config";

export default function Home() {
  const { agentProof } = config;

  return (
    <>
      <Hero />

      <section aria-labelledby="featured-heading" className="container-site pt-8 sm:pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="featured-heading" className="text-h2 font-bold tracking-tight">
            Featured projects
          </h2>
          <Link href="/projects" className="link inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold">
            All projects
            <ArrowRightIcon size={14} />
          </Link>
        </div>

        <ul className="mt-3 grid gap-4 sm:gap-5 md:grid-cols-2">
          {config.featuredProjects.map((project) => (
            <li
              key={project.slug}
              className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 sm:p-6"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-h3 font-bold">
                  <Link
                    href={`/projects#${project.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {project.title}
                  </Link>
                </h3>
                <span className="text-meta text-muted tabular-nums">{project.year}</span>
              </div>
              <p className="text-sm">{project.summary}</p>
              {project.proof && (
                <p className="border-l-2 border-accent pl-3 text-sm font-semibold text-ink">
                  {project.proof}
                </p>
              )}
              <StackList items={project.stack} />
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">
                <ProjectLinks project={project} />
                <Link
                  href={`/projects#${project.slug}`}
                  className="link inline-flex min-h-6 items-center gap-1.5 text-sm font-semibold"
                >
                  How it works
                  <span className="sr-only">: {project.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-5 max-w-prose text-sm">
          Agents with guardrails:{" "}
          <Link href={`/projects#${agentProof.slug}`} className="link font-semibold">
            {agentProof.linkText}
          </Link>{" "}
          {agentProof.text}
        </p>

        <div className="mt-10 grid gap-x-8 gap-y-1 border-t border-line pt-6 sm:mt-12 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <h2 className="label pt-0.5">Currently</h2>
          <p className="max-w-prose">{config.hero.currently}</p>
        </div>
      </section>

      <CommitTimeline />
    </>
  );
}
