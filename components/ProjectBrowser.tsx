"use client";

import { useEffect, useState } from "react";
import { areas, projects, type Area } from "@/config";
import ProjectCard from "./ProjectCard";

type Filter = Area | "All";

/** The secondary catalogue: every non-featured project, filterable by area. */
export default function ProjectBrowser() {
  const [filter, setFilter] = useState<Filter>("All");
  const catalogue = projects.filter((p) => !p.featured);

  // A link to a specific entry (for example /projects/#agent-harness) should
  // land on it, so reset the filter if that entry is currently filtered out.
  useEffect(() => {
    const onHash = () => {
      const slug = window.location.hash.slice(1);
      if (slug && projects.some((p) => p.slug === slug && !p.featured)) setFilter("All");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const count = (f: Filter) =>
    f === "All" ? catalogue.length : catalogue.filter((p) => p.areas.includes(f)).length;
  const options: Filter[] = ["All", ...areas.filter((a) => count(a) > 0)];
  const visible =
    filter === "All" ? catalogue : catalogue.filter((p) => p.areas.includes(filter));

  return (
    <section aria-labelledby="more-title" className="mt-6">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="more-title" className="font-display text-xl font-semibold text-ink">
          More projects
        </h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span id="filter-label" className="text-sm text-muted">
            Filter by area
          </span>
          <div role="group" aria-labelledby="filter-label" className="flex flex-wrap gap-1.5">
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
                      : "border-rule bg-panel text-ink hover:border-ink"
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
        </div>
      </div>
      <p className="sr-only" role="status">
        Showing {visible.length} of {catalogue.length} projects
      </p>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {visible.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
