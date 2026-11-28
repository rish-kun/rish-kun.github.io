"use client";

import { useRef, useState } from "react";

/**
 * Copies `text` and says so. If the clipboard is blocked, it says that
 * instead; the text is always printed next to the button, so it can still
 * be selected by hand.
 */
export function Copy({ text, label = "Copy", className = "btn" }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it to copy" : label}</span>
    </button>
  );
}
