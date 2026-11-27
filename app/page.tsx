import Link from "next/link";
import Hero from "@/components/Hero";
import CommitTimeline from "@/components/CommitTimeline";
import { StackList } from "@/components/ProjectParts";
import { ArrowRightIcon } from "@/components/icons";
import { config } from "@/config";

export default function Home() {
  return (
    <>
      <Hero />

      <section aria-labelledby="featured-heading" className="container-site pt-14 sm:pt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="featured-heading" className="text-h2 font-bold tracking-tight">
            Featured projects
          </h2>
          <Link href="/projects" className="link inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold">
            All projects
            <ArrowRightIcon size={14} />
          </Link>
        </div>

        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {config.featuredProjects.map((project) => (
            <li key={project.slug} className="flex">
              <Link
                href={`/projects#${project.slug}`}
                className="group flex w-full flex-col gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong sm:p-6"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-h3 font-bold text-ink underline-offset-4 group-hover:underline">
                    {project.title}
                  </span>
                  <span className="text-meta text-muted tabular-nums">{project.year}</span>
                </span>
                <span className="text-sm">{project.summary}</span>
                <span className="mt-auto block">
                  <StackList items={project.stack} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CommitTimeline />
    </>
  );
}
