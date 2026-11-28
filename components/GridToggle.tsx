"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** Shows the page's 12-column grid and 8px baseline. Press G, or use the button. */
export default function GridToggle() {
  const [on, setOn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "g" && e.key !== "G") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      setOn((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className="gridbtn"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        title="Show the layout grid (G)"
      >
        Grid
      </button>
      {mounted
        ? createPortal(
            <div className={`overlay ${on ? "on" : ""}`} aria-hidden="true">
              <div className="base" />
              <div className="grid">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className={i >= 6 ? "c-wide" : ""} />
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
