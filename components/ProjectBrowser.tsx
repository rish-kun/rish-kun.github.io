"use client";

import { useState } from "react";
import { areas, projects, type Area } from "@/config";
import ProjectCard from "./ProjectCard";

type Filter = Area | "All";

export default function ProjectBrowser() {
  const [filter, setFilter] = useState<Filter>("All");
  const options: Filter[] = ["All", ...areas];

  const count = (f: Filter) =>
    f === "All" ? projects.length : projects.filter((p) => p.areas.includes(f)).length;

  const visible =
    filter === "All" ? projects : projects.filter((p) => p.areas.includes(filter));
  const featured = visible.filter((p) => p.featured);
  const rest = visible.filter((p) => !p.featured);

  return (
    <div className="flex flex-col gap-4">
      <div className="panel flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div role="group" aria-label="Filter projects by area" className="flex flex-wrap gap-1.5">
          {options.map((o) => {
            const active = o === filter;
            return (
              <button
                key={o}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(o)}
                className={`flex min-h-[2.25rem] items-center gap-2 rounded-sm border px-2.5 text-sm transition-colors ${
                  active
                    ? "border-ink bg-ink text-bg"
                    : "border-rule text-ink hover:border-ink"
                }`}
              >
                {o}
                <span className={`font-mono text-xs ${active ? "" : "text-muted"}`}>
                  {count(o)}
                </span>
              </button>
            );
          })}
        </div>
        <p className="meta shrink-0" role="status">
          Showing {visible.length} of {projects.length}
        </p>
      </div>

      {featured.map((p) => (
        <ProjectCard key={p.slug} project={p} layout="wide" headingLevel="h2" />
      ))}

      {rest.length > 0 && (
        <div className="grid items-start gap-4 md:grid-cols-2">
          {rest.map((p) => (
            <ProjectCard key={p.slug} project={p} headingLevel="h2" />
          ))}
        </div>
      )}
    </div>
  );
}
