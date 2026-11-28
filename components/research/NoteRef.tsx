"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";

const GAP = 8;
const EDGE = 8;

/**
 * A numbered note marker. The note opens in a card beside the text, the
 * same way a receipt does (components/ui/FactPopover.tsx): a native
 * popover, so it sits above everything, closes on Escape or a tap outside,
 * and never moves focus. Script only places it, above the marker or below
 * when there is no room, clamped to the viewport.
 *
 * Mouse: hover opens it and it stays while the pointer is over the marker
 * or the card. A tap, click, Enter or Space pins it open; the same again
 * closes it. Every note is also listed under "Notes" at the foot of the
 * entry, and the card links there, so nothing is only in the popover.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const pinned = useRef(false);
  const wasPinnedOnDown = useRef(false);
  const [open, setOpen] = useState(false);

  const isOpen = () => !!pop.current?.matches(":popover-open");

  const place = () => {
    const b = btn.current;
    const p = pop.current;
    if (!b || !p) return;
    const r = b.getBoundingClientRect();
    const w = p.offsetWidth;
    const h = p.offsetHeight;
    const left = Math.max(EDGE, Math.min(r.left - 12, window.innerWidth - w - EDGE));
    const above = r.top - h - GAP;
    const top = above < 52 ? Math.min(r.bottom + GAP, window.innerHeight - h - EDGE) : above;
    p.style.inset = "auto";
    p.style.margin = "0";
    p.style.left = `${Math.round(left)}px`;
    p.style.top = `${Math.round(Math.max(EDGE, top))}px`;
  };

  const show = () => {
    const p = pop.current;
    if (!p || typeof p.showPopover !== "function" || isOpen()) return;
    p.showPopover();
  };
  const hide = () => {
    if (isOpen()) pop.current?.hidePopover();
  };

  useEffect(() => {
    const p = pop.current;
    if (!p) return;
    const onToggle = (e: Event) => {
      const now = (e as ToggleEvent).newState === "open";
      setOpen(now);
      if (now) {
        place();
        window.addEventListener("scroll", place, { capture: true, passive: true });
        window.addEventListener("resize", place);
      } else {
        pinned.current = false;
        window.removeEventListener("scroll", place, { capture: true });
        window.removeEventListener("resize", place);
      }
    };
    p.addEventListener("toggle", onToggle);
    return () => {
      p.removeEventListener("toggle", onToggle);
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
      window.clearTimeout(timer.current);
    };
  }, []);

  const hoverIn = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(show, 140);
  };
  const hoverOut = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!pinned.current) hide();
    }, 200);
  };

  return (
    <span className="rs-ref">
      {/* A word joiner, so the marker never wraps to a line of its own. */}
      {"\u2060"}
      <button
        ref={btn}
        type="button"
        id={`note-ref-${n}`}
        // Without script the browser still toggles the popover; with it, the click handler takes over.
        popoverTarget={id}
        aria-label={`Note ${n}`}
        aria-expanded={open}
        aria-describedby={id}
        onPointerDown={() => {
          wasPinnedOnDown.current = isOpen() && pinned.current;
        }}
        onClick={(e) => {
          e.preventDefault();
          window.clearTimeout(timer.current);
          // A press on the marker while its note is pinned closes it (a tap outside already did, on pointer input).
          const close = wasPinnedOnDown.current || (isOpen() && pinned.current);
          wasPinnedOnDown.current = false;
          if (close) {
            hide();
            return;
          }
          pinned.current = true;
          show();
        }}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
      >
        {n}
      </button>
      <span
        ref={pop}
        id={id}
        popover="auto"
        className="fact-pop rs-note"
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
      >
        <span className="fact-k">Note {n}</span>
        <span className="rs-note-t">{children}</span>
        <span className="fact-links">
          <a href={`#note-${n}`} onClick={hide}>
            In the notes list
          </a>
        </span>
      </span>
    </span>
  );
}
