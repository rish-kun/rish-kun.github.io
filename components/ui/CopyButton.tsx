"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/kit/Icon";

interface Props {
  /** What goes on the clipboard. */
  text: string;
  /** Names the thing for screen readers: "Copy email address". */
  label: string;
  /** The id of the element that shows `text`; if the clipboard refuses, that text is selected instead. */
  selects?: string;
}

/**
 * Copies a short string. The icon turns into a tick for a moment and the
 * word changes with it, so the confirmation is where the eye already is.
 * If the browser refuses the clipboard, the visible text is selected so the
 * reader can copy it by hand; the button never claims a copy that didn't happen.
 */
export function CopyButton({ text, label, selects }: Props) {
  const [state, setState] = useState<"idle" | "done" | "selected">("idle");
  const timer = useRef(0);

  const settle = (next: "done" | "selected") => {
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };

  const fallback = () => {
    const el = selects ? document.getElementById(selects) : null;
    if (!el) return;
    window.getSelection()?.selectAllChildren(el);
    settle("selected");
  };

  const copy = () => {
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(text).then(() => settle("done"), fallback);
  };

  return (
    <button type="button" className="copy" data-state={state} onClick={copy} aria-label={label} title={label}>
      <span className="copy-ic" aria-hidden="true">
        <Icon name="copy" size={14} />
        <Icon name="check" size={14} />
      </span>
      {/* The two longer words are laid in the same cell, unseen, so the button is as wide as its longest state and never moves the row. */}
      <span className="copy-w">
        <span aria-live="polite">{state === "done" ? "Copied" : state === "selected" ? "Selected" : "Copy"}</span>
        <span aria-hidden="true">Copied</span>
        <span aria-hidden="true">Selected</span>
      </span>
    </button>
  );
}
