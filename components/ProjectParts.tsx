import type { Project } from "@/config";
import RichText from "./RichText";
import { ExternalIcon, GitHubIcon, LockIcon } from "./icons";

export function StackList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
      {items.map((item) => (
        <li key={item} className="tag">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PointList({ points }: { points: string[] }) {
  return (
    <ul className="space-y-3 text-sm text-body">
      {points.map((point) => (
        <li key={point} className="relative pl-4">
          <span
            aria-hidden
            className="absolute left-0 top-[0.6875rem] h-px w-2 bg-line-strong"
          />
          <RichText text={point} />
        </li>
      ))}
    </ul>
  );
}

/** Links for public work; a plain "private" note otherwise. */
export function ProjectLinks({ project }: { project: Project }) {
  if (project.links.length === 0) {
    return (
      <p className="inline-flex items-center gap-1.5 text-meta text-muted">
        <LockIcon />
        Private, no public link
      </p>
    );
  }

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {project.links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex min-h-6 items-center gap-1.5 text-sm font-semibold"
          >
            {link.label === "GitHub" ? <GitHubIcon size={15} /> : <ExternalIcon />}
            {link.label}
            <span className="sr-only">
              {" "}
              for {project.title} (opens in a new tab)
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
