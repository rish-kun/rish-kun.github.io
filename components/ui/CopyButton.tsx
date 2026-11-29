"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/kit/Icon";

interface Props {
  /** What goes on the clipboard. */
  text: string;
  /** Names the thing for screen readers: "Copy email address". */
  label: string;
  /** Kept for callers; the manual fallback now shows `text` itself. */
  selects?: string;
}

/**
 * Copies a short string. An icon button everywhere it appears; the icon
 * turns into a tick for a moment, so the confirmation is where the eye already is.
 * If the browser refuses the clipboard, the visible text is selected so the
 * reader can copy it by hand; the button never claims a copy that didn't happen.
 */
export function CopyButton({ text, label }: Props) {
  const [state, setState] = useState<"idle" | "done" | "selected">("idle");
  const [manual, setManual] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (manual) field.current?.select();
  }, [manual]);
  const timer = useRef(0);

  const settle = (next: "done" | "selected") => {
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };

  // The clipboard refused: offer the exact text (not the displayed block, which may carry prompts) to copy by hand.
  const fallback = () => {
    setManual(true);
    settle("selected");
  };

  const copy = () => {
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(text).then(() => settle("done"), fallback);
  };

  return (
    <>
    <button type="button" className="copy" data-state={state} onClick={copy} aria-label={label} title={label}>
      <span className="copy-ic" aria-hidden="true">
        <Icon name="copy" size={14} />
        <Icon name="check" size={14} />
      </span>
      {/* Not shown: the icon is the control. A screen reader hears the state change here. */}
      <span className="copy-w" aria-live="polite">
        {state === "done" ? "Copied" : state === "selected" ? "Copy manually" : ""}
      </span>
    </button>
    {manual && (
      <span className="copy-manual" role="status">
        <span>Copy manually</span>
        <input
          ref={field}
          readOnly
          value={text}
          aria-label={`${label}: select and copy`}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => setManual(false)}
        />
      </span>
    )}
    </>
  );
}
