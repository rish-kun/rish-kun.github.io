"use client";

import { useEffect, useRef, useState } from "react";

/** Copies a code block. Says "Copied" for a moment, to sighted and screen-reader users alike. */
export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1600);
  };

  return (
    <button type="button" className="rs-copy" onClick={copy}>
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Press ⌘C" : "Copy"}</span>
    </button>
  );
}
