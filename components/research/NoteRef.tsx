"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

/**
 * A numbered note marker. The note opens beside the text.
 *
 *   mouse     opens on hover and stays open while the pointer is on the
 *             marker or on the note; a click follows the link to "Notes".
 *   keyboard  opens on focus; Enter follows the link to "Notes".
 *   touch     a tap opens it, a second tap or a tap elsewhere closes it.
 *   Escape    closes it and leaves focus where it was. It stays closed until
 *             the pointer and the focus have both left the marker.
 *
 * Whether the note shows is decided here and nowhere else: the stylesheet
 * has no :hover or :focus rule for it, which is what used to keep a note on
 * screen after Escape. The same note is listed under "Notes" at the foot of
 * the entry and the marker links there, so nothing depends on JavaScript.
 */
export function NoteRef({ n, children }: { n: number; children: ReactNode }) {
  // "peek" follows the pointer or the focus; "pin" is a tap and stays.
  const [open, setOpen] = useState<false | "peek" | "pin">(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const dismissed = useRef(false);
  const lastPointer = useRef<string | null>(null);
  const tipId = useId();

  /** Keep the note inside the text column, and put it below the marker when there is no room above. */
  const place = useCallback(() => {
    const el = wrap.current;
    const box = tip.current;
    const column = el?.closest(".rs");
    if (!el || !box || !column) return;
    const col = column.getBoundingClientRect();
    const at = el.getBoundingClientRect();
    const width = Math.min(336, col.width);
    const left = Math.min(Math.max(at.left + at.width / 2 - width / 2, col.left), col.right - width);
    el.style.setProperty("--tip-x", `${Math.round(left - at.left)}px`);
    el.style.setProperty("--tip-w", `${Math.round(width)}px`);
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top")) || 56;
    el.dataset.side = at.top - box.offsetHeight - 10 < bar + 8 ? "below" : "above";
  }, []);

  // The note is laid out by now (it is display: none while closed), so its height is real.
  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      dismissed.current = hovered.current || focused.current;
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  const peek = () => {
    if (!dismissed.current) setOpen((v) => v || "peek");
  };
  /** Ends a passing look once neither the pointer nor the focus is here. A pinned note stays. */
  const leave = () => {
    if (hovered.current || focused.current) return;
    dismissed.current = false;
    setOpen((v) => (v === "peek" ? false : v));
  };

  const onPointerEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = true;
    peek();
  };
  const onPointerLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = false;
    leave();
  };

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const pointer = lastPointer.current;
    lastPointer.current = null;
    // Mouse and keyboard already have the note showing; the click goes to the full list.
    if (pointer !== "touch" && pointer !== "pen") return;
    e.preventDefault();
    dismissed.current = false;
    setOpen((v) => (v === "pin" ? false : "pin"));
  };

  return (
    <span
      className="rs-ref"
      ref={wrap}
      data-open={open || undefined}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <a
        href={`#note-${n}`}
        id={`note-ref-${n}`}
        aria-label={`Note ${n}`}
        aria-describedby={tipId}
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType;
        }}
        onClick={onClick}
        onFocus={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) return;
          focused.current = true;
          peek();
        }}
        onBlur={() => {
          focused.current = false;
          leave();
        }}
      >
        {n}
      </a>
      <span className="rs-tip" role="tooltip" id={tipId} ref={tip}>
        <b>note {n}</b>
        {children}
      </span>
    </span>
  );
}
