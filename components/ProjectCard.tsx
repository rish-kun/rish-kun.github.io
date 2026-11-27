import type { Project } from "@/config";
import RichText from "./RichText";

/**
 * A project presented like a service entry: identity and visibility in the
 * header, then summary, stack, how it works, and links.
 *
 * `layout="wide"` puts "How it works" beside the summary and always shows it.
 * `layout="compact"` tucks it behind a native disclosure.
 */
export default function ProjectCard({
  project,
  layout = "compact",
  headingLevel = "h3",
}: {
  project: Project;
  layout?: "wide" | "compact";
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const isPublic = project.visibility === "public";

  const howItWorks = (
    <ul className="space-y-2.5 text-sm leading-relaxed text-ink">
      {project.details.map((d, i) => (
        <li key={i} className="grid grid-cols-[0.75rem_1fr] gap-2">
          <span aria-hidden="true" className="mt-[0.6em] h-px w-2.5 bg-muted" />
          <span>
            <RichText text={d} />
          </span>
        </li>
      ))}
    </ul>
  );

  const overview = (
    <div className="flex flex-col gap-4">
      <p className="max-w-[62ch] text-[0.95rem] leading-relaxed text-ink">
        {project.summary}
      </p>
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
    </div>
  );

  return (
    <article className="panel flex min-w-0 flex-col">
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

      {layout === "wide" ? (
        <div className="grid gap-x-8 gap-y-6 p-4 sm:p-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {overview}
          <div>
            <p className="mb-3 text-sm font-medium text-muted">How it works</p>
            {howItWorks}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
          {overview}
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
            <div className="pt-3">{howItWorks}</div>
          </details>
        </div>
      )}
    </article>
  );
}
