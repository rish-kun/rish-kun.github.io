"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

type Open = false | "hover" | "pinned";

/**
 * A number that carries its source. It is a real button: hover shows the
 * source, a click or tap pins it open, Escape closes it without moving
 * focus, and the note is nudged sideways so it never leaves the screen.
 * Screen readers get the source as the button's description either way.
 *
 * Only wrap a value that has a real source (a repo path, the resume,
 * timeline.json). When the number has a line in an exhibit, use <Mark>.
 */
export function Fact({ source, children }: { source: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState<Open>(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);

  // Keep the note inside the viewport.
  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) return;
    el.style.setProperty("--shift", "0px");
    const r = el.getBoundingClientRect();
    const pad = 12;
    const width = document.documentElement.clientWidth;
    let shift = 0;
    if (r.right > width - pad) shift = width - pad - r.right;
    if (r.left + shift < pad) shift = pad - r.left;
    el.style.setProperty("--shift", `${Math.round(shift)}px`);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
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

  return (
    <span
      className="fact"
      ref={wrap}
      data-open={open ? "true" : undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setOpen((o) => o || "hover");
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen((o) => (o === "hover" ? false : o));
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="fact-btn"
        aria-expanded={open === "pinned"}
        aria-describedby={id}
        onClick={() => setOpen((o) => (o === "pinned" ? false : "pinned"))}
      >
        {children}
      </button>
      <span className="fact-tip" role="note" id={id} hidden={!open} ref={tip}>
        <b>Source</b>
        {source}
      </span>
    </span>
  );
}
