"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface Props {
  source: string;
  link?: { href: string; label: string };
  /** The receipt's row on /numbers/. */
  row?: string;
  children: ReactNode;
}

const GAP = 8;
const EDGE = 8;

/**
 * The receipt's disclosure. It is a native popover, so it sits in the top
 * layer, closes on Escape or a tap outside, and never moves focus. Script
 * only places it: above the number, flipped below when there is no room,
 * and clamped to the viewport so it can't run off a narrow screen.
 *
 * Mouse: hover opens it and it stays while the pointer is over the number
 * or the card. A click, tap, Enter or Space pins it open.
 */
export function FactPopover({ source, link, row, children }: Props) {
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
    // Lined up with the number's left edge (a little outdented), then kept inside the viewport.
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

  const hoverIn = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(show, 140);
  };
  const hoverOut = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!pinned.current) hide();
    }, 200);
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="fact"
        // Without script the browser still toggles the popover; with it, the click handler takes over.
        popoverTarget={id}
        aria-expanded={open}
        aria-describedby={id}
        onPointerDown={() => {
          wasPinnedOnDown.current = isOpen() && pinned.current;
        }}
        onClick={(e) => {
          e.preventDefault();
          window.clearTimeout(timer.current);
          // A press on the number while it is pinned closes it (the tap outside already did, on pointer input).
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
        {children}
      </button>
      <span ref={pop} id={id} popover="auto" className="fact-pop" onPointerEnter={hoverIn} onPointerLeave={hoverOut}>
        <span className="fact-k">Source</span>
        <span className="fact-src">{source}</span>
        {(link || row) && (
          <span className="fact-links">
            {link &&
              (link.href.startsWith("/") && !link.href.endsWith(".pdf") ? (
                <Link href={link.href}>{link.label}</Link>
              ) : (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            {row && <Link href={row}>Its row in Numbers</Link>}
          </span>
        )}
      </span>
    </>
  );
}
