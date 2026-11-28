"use client";

import type { ReactNode } from "react";
import { usePress } from "./PressContext";

export function ReadButton({ slug, children, className = "btn btn-primary" }: { slug: string; children: ReactNode; className?: string }) {
  const { read } = usePress();
  return (
    <button type="button" className={className} onClick={() => read(slug)}>
      {children}
    </button>
  );
}

/** Puts a volume on display and scrolls back up to the shelf. */
export function ShowButton({ slug, children, className }: { slug: string; children: ReactNode; className?: string }) {
  const { setDisplayed } = usePress();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        setDisplayed(slug);
        document.getElementById("shelf")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      }}
    >
      {children}
    </button>
  );
}
