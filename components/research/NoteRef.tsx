"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

type Open = false | "hover" | "pinned";

/**
 * A numbered side note. It behaves like <Fact>: hover shows the note, a
 * click or tap pins it open, Escape closes it without moving focus, and the
 * note is nudged sideways so it stays inside the text column and the
 * screen. The same note is listed under "Notes" at the foot of the entry,
 * and without script the marker is a plain link to it.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState<Open>(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);

  // Keep the note inside the paper column, and inside the viewport.
  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) return;
    el.style.setProperty("--shift", "0px");
    const r = el.getBoundingClientRect();
    const pad = 12;
    const column = wrap.current?.closest(".split-prose")?.getBoundingClientRect();
    const min = Math.max(pad, (column?.left ?? 0) + pad);
    const max = Math.min(document.documentElement.clientWidth, column?.right ?? Infinity) - pad;
    let shift = 0;
    if (r.right > max) shift = max - r.right;
    if (r.left + shift < min) shift = min - r.left;
    el.style.setProperty("--shift", `${Math.round(shift)}px`);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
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

  const toggle = () => setOpen((o) => (o === "pinned" ? false : "pinned"));

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    toggle();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key !== " ") return;
    e.preventDefault();
    toggle();
  };

  return (
    <span
      className="rs-ref"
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
      <a
        href={`#note-${n}`}
        id={`note-ref-${n}`}
        role="button"
        aria-label={`Note ${n}`}
        aria-expanded={open === "pinned"}
        aria-describedby={id}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        {n}
      </a>
      <span className="rs-tip" role="note" id={id} hidden={!open} ref={tip}>
        <b>Note {n}</b>
        {children}
      </span>
    </span>
  );
}
