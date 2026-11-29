import type { Project } from "@/content/projects";
import { ProjectCard } from "@/components/kit/ProjectCard";

/**
 * Selected work on Home: the flagships side by side, and any project after
 * them as one wide card (cover on the left) across the full column, so an
 * odd count never leaves a hole. Under 600px of its own width everything is
 * a single column of ordinary cards.
 */
export function WorkCards({ projects, label }: { projects: Project[]; label: string }) {
  const odd = projects.length % 2 === 1;
  return (
    <div className="work">
      <ul className="work-grid" aria-label={label}>
        {projects.map((p, i) => {
          const wide = odd && i === projects.length - 1;
          return (
            <li key={p.slug} className={wide ? "work-wide" : undefined}>
              <ProjectCard project={p} className={wide ? "kit-card-wide" : undefined} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
