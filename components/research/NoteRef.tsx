"use client";

import { useId, type MouseEvent, type ReactNode } from "react";
import { useTip } from "@/components/ui/useTip";

/**
 * A numbered note marker. The note opens beside the text: on hover or
 * keyboard focus with a mouse, on tap with a finger (tap again, tap
 * elsewhere or press Escape to close). The same note is listed under
 * "Notes" at the foot of the entry, and with a mouse or keyboard the
 * marker links there, so nothing depends on JavaScript.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  const tip = useTip<HTMLSpanElement>({ within: ".rs", maxWidth: 320 });
  const tipId = useId();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // With a mouse the note is already showing on hover, so the click follows the link.
    if (window.matchMedia("(hover: hover)").matches) return;
    e.preventDefault();
    tip.toggle();
  };

  return (
    <span
      className="rs-ref"
      ref={tip.ref}
      data-open={tip.open || undefined}
      data-dismissed={tip.dismissed || undefined}
      {...tip.handlers}
    >
      <a
        href={`#note-${n}`}
        id={`note-ref-${n}`}
        aria-label={`Note ${n}`}
        aria-describedby={tipId}
        onClick={onClick}
      >
        {n}
      </a>
      <span className="rs-tip" role="tooltip" id={tipId}>
        <b>Note {n}</b>
        {children}
      </span>
    </span>
  );
}
