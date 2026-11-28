"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

interface Props {
  /** "src" for a receipt (a number and its source), "def" for a glossary term. */
  kind: "src" | "def";
  /** The words in the running text. */
  children: ReactNode;
  /** What is printed in the margin. */
  slip: ReactNode;
}

/**
 * A marked run of text with a slip that belongs to it. On a wide screen the
 * slip is always printed in the margin beside the line. Where there is no
 * margin (under 1240px, and inside tables and strips) the mark is a button:
 * tap it and the slip opens under the line, tap again or press Escape to
 * close. The slip is the button's description, so a screen reader reads the
 * sentence without interruption and hears the source on the mark.
 */
export function Marginal({ kind, children, slip }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <span className={`fact fact-${kind}`} data-open={open || undefined}>
      <button
        type="button"
        className="fact-n"
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKeyDown}
      >
        {children}
      </button>
      <span className={`slip slip-${kind}`} id={id} aria-hidden="true">
        {slip}
      </span>
    </span>
  );
}
