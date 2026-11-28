"use client";

import { useEffect, useState } from "react";

/**
 * Per-visit switches shared by the three concepts.
 *  - still: prefers-reduced-motion, or ?still=1 — every animation jumps to its end state.
 *  - theme: ?theme=dark|light overrides the system colour scheme.
 *  - shot:  ?shot=<name> presets a concept's state (used for the review screenshots).
 * It is null until the page has mounted, so nothing animates before we know.
 */
export type Env = { still: boolean; theme: "dark" | "light" | null; shot: string | null };

export function useEnv(): Env | null {
  const [env, setEnv] = useState<Env | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const theme = q.get("theme");
    setEnv({
      still: q.has("still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      theme: theme === "dark" || theme === "light" ? theme : null,
      shot: q.get("shot"),
    });
  }, []);
  return env;
}

export function rootProps(env: Env | null) {
  return {
    "data-theme": env?.theme ?? undefined,
    "data-still": env?.still ? "" : undefined,
  };
}
