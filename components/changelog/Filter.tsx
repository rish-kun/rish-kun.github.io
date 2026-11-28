"use client";

import { useState } from "react";
import type { ChangeKind } from "@/lib/changelog";

type Value = "all" | ChangeKind;

const OPTIONS: { value: Value; label: string }[] = [
  { value: "all", label: "All" },
  { value: "project", label: "Projects" },
  { value: "research", label: "Research" },
  { value: "role", label: "Roles" },
];

/** Narrows the changelog to one kind. Sets data-filter on the stream; CSS hides the rest. */
export function Filter({ target, counts }: { target: string; counts: Record<Value, number> }) {
  const [value, setValue] = useState<Value>("all");

  const pick = (v: Value) => {
    setValue(v);
    const el = document.getElementById(target);
    if (el) el.dataset.filter = v;
  };

  return (
    <div className="seg" role="group" aria-label="Show in the changelog">
      {OPTIONS.filter((o) => counts[o.value] > 0).map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => pick(o.value)}>
          {o.label} <span>{counts[o.value]}</span>
        </button>
      ))}
    </div>
  );
}
