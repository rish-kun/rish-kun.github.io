"use client";

import { useState } from "react";

export interface AreaOption {
  /** "all", or an area slug such as "ai-agents". */
  value: string;
  label: string;
  count: number;
}

/**
 * Narrows the projects index to one area. Sets data-filter on the list and
 * CSS hides the rest (projects.css), so the list itself needs no JavaScript
 * and shows everything without it.
 */
export function AreaFilter({ target, options }: { target: string; options: AreaOption[] }) {
  const [value, setValue] = useState("all");
  const current = options.find((o) => o.value === value) ?? options[0];

  const pick = (v: string) => {
    setValue(v);
    const el = document.getElementById(target);
    if (el) el.dataset.filter = v;
  };

  return (
    <>
      <div className="seg pj-seg" role="group" aria-label="Show projects by area">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => pick(o.value)}>
            {o.label} <span>{o.count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {value === "all"
          ? `Showing all ${current.count} projects.`
          : `Showing ${current.count} ${current.count === 1 ? "project" : "projects"} in ${current.label}.`}
      </p>
    </>
  );
}
