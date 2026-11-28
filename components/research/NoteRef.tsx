"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

/**
 * A numbered side note. It uses the handbook's one slip mechanism, the same
 * classes a receipt does (`.fact`, `.slip` in app/globals.css): on a wide
 * screen the note is printed in the margin beside its line; where the
 * margin folds, the number is a button that opens the note under the line.
 * Tap it again or press Escape to close. The same note is listed under
 * "Notes" at the end of the entry, which links back to this marker.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  // Escape closes the note wherever focus is: a tap does not always focus a button.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span className="fact fact-note" data-open={open || undefined}>
      <button
        type="button"
        className="fact-n rs-ref"
        id={`note-ref-${n}`}
        aria-label={`Note ${n}`}
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen((v) => !v)}
      >
        {n}
      </button>
      <span className="slip slip-note" id={id} aria-hidden="true">
        <b>{n}</b>
        {children}
      </span>
    </span>
  );
}
