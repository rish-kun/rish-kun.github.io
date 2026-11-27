"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/config";
import { PointList, ProjectLinks, StackList } from "./ProjectParts";

function ProjectDetail({ project, headingId }: { project: Project; headingId?: string }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 id={headingId} className="text-h3 font-bold">
            {project.title}
          </h3>
          <span className="flex-none text-meta text-muted tabular-nums">{project.year}</span>
        </div>
        <p className="mt-2 text-ink">{project.summary}</p>
      </div>
      <PointList points={project.points} />
      <StackList items={project.stack} />
      <ProjectLinks project={project} />
    </div>
  );
}

/**
 * Secondary projects. Wide screens keep the site's list-and-detail layout
 * (a vertical tab list); narrow screens show every project in full, so
 * nothing is hidden behind a tap.
 */
export default function MoreProjects({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wideRef = useRef<HTMLDivElement>(null);
  const current = projects[selected];

  // A link such as /projects#agent-harness selects that project. On wide
  // screens the element carrying the id is hidden, so scroll to the list.
  useEffect(() => {
    const sync = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      const index = projects.findIndex((project) => project.slug === slug);
      if (index === -1) return;
      setSelected(index);
      const wide = wideRef.current;
      if (wide && wide.offsetParent !== null) wide.scrollIntoView({ block: "start" });
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [projects]);

  const select = (index: number) => {
    const next = (index + projects.length) % projects.length;
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(moves[event.key]);
    }
  };

  return (
    <>
      <ul className="flex flex-col gap-4 lg:hidden">
        {projects.map((project) => (
          <li
            key={project.slug}
            id={project.slug}
            className="scroll-mt-6 rounded-xl border border-line bg-surface p-5 sm:p-6"
          >
            <ProjectDetail project={project} />
          </li>
        ))}
      </ul>

      <div ref={wideRef} className="hidden scroll-mt-6 gap-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <div
          role="tablist"
          aria-label="More projects"
          aria-orientation="vertical"
          className="flex flex-col gap-2"
        >
          {projects.map((project, index) => {
            const isActive = index === selected;
            return (
              <button
                key={project.slug}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`tab-${project.slug}`}
                aria-selected={isActive}
                aria-controls="more-projects-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setSelected(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`rounded-xl border px-5 py-4 text-left transition-colors ${
                  isActive
                    ? "border-ink bg-surface"
                    : "border-line bg-transparent hover:border-line-strong hover:bg-surface"
                }`}
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-ink">{project.title}</span>
                  <span className="flex-none text-meta text-muted tabular-nums">
                    {project.isPrivate ? "Private · " : ""}
                    {project.year}
                  </span>
                </span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{project.summary}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id="more-projects-panel"
          aria-labelledby={`tab-${current.slug}`}
          tabIndex={0}
          className="sticky top-6 rounded-xl border border-line bg-surface p-7"
        >
          <ProjectDetail project={current} />
        </div>
      </div>
    </>
  );
}
