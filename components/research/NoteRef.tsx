"use client";

import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";

/**
 * A numbered note marker. The note opens beside the text: on hover or
 * keyboard focus with a mouse, on tap with a finger (tap again, tap
 * elsewhere or press Escape to close). The same note is listed under
 * "Notes" at the foot of the entry, and with a mouse or keyboard the
 * marker links there, so nothing depends on JavaScript.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const tipId = useId();

  /** Keep the note inside the text column, and flip it below near the top of the window. */
  const place = useCallback(() => {
    const el = wrap.current;
    const column = el?.closest(".rs");
    if (!el || !column) return;
    const col = column.getBoundingClientRect();
    const at = el.getBoundingClientRect();
    const width = Math.min(320, col.width);
    const left = Math.min(Math.max(at.left + at.width / 2 - width / 2, col.left), col.right - width);
    el.style.setProperty("--tip-x", `${Math.round(left - at.left)}px`);
    el.style.setProperty("--tip-w", `${Math.round(width)}px`);
    el.dataset.side = at.top < 240 ? "below" : "above";
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // With a mouse the note is already showing on hover, so the click follows the link.
    if (window.matchMedia("(hover: hover)").matches) return;
    e.preventDefault();
    place();
    setOpen((v) => !v);
  };

  return (
    <span className="rs-ref" ref={wrap} data-open={open || undefined} onPointerEnter={place} onFocus={place}>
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
