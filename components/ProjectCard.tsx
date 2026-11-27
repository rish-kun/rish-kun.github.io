import type { Project } from "@/config";
import RichText from "./RichText";

/**
 * A project presented like a service entry: identity and visibility in the
 * header, then summary, proof line, stack and links. The implementation
 * notes sit behind a native "How it works" disclosure, collapsed by default.
 */
export default function ProjectCard({
  project,
  headingLevel = "h3",
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const isPublic = project.visibility === "public";

  return (
    <article id={project.slug} className="panel flex min-w-0 scroll-mt-20 flex-col">
      <header className="panel-head">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <Heading className="panel-title">{project.name}</Heading>
          {project.alias && <span className="meta">{project.alias}</span>}
        </div>
        <p className="meta flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-[1px] border ${
                isPublic ? "border-ink bg-ink" : "border-muted"
              }`}
            />
            {isPublic ? "Public" : "Private, no public link"}
          </span>
          <span>{project.year}</span>
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <p className="max-w-[62ch] text-[0.95rem] leading-relaxed text-ink">{project.summary}</p>
        {project.proof && (
          <p className="max-w-[62ch] border-l-2 border-accent pl-3 text-sm leading-relaxed text-ink">
            {project.proof}
          </p>
        )}
        {project.stack.length > 0 && (
          <ul aria-label="Stack" className="flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <li key={s} className="token">
                {s}
              </li>
            ))}
          </ul>
        )}
        {project.links.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {project.links.map((l) => (
              <li key={l.href}>
                <a
                  className="btn"
                  href={l.href}
                  rel="noopener noreferrer"
                  aria-label={`${l.label}: ${project.name}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <details className="group mt-auto border-t border-rule pt-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              aria-hidden="true"
              className="transition-transform group-open:rotate-90"
            >
              <path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            How it works
            <span className="sr-only">: {project.name}</span>
          </summary>
          <ul className="space-y-2.5 pt-3 text-sm leading-relaxed text-ink">
            {project.details.map((d, i) => (
              <li key={i} className="grid grid-cols-[0.75rem_1fr] gap-2">
                <span aria-hidden="true" className="mt-[0.6em] h-px w-2.5 bg-muted" />
                <span>
                  <RichText text={d} />
                </span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}
