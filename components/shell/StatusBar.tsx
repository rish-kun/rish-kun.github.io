"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { receipt } from "@/lib/receipt";
import { CloseIcon } from "@/components/ui/Icons";

interface Props {
  /** Commits in the latest months of the snapshot, already formatted. */
  commits: string;
  months: number;
  /** "27 Nov 2026" */
  snapshot: string;
}

/**
 * The bar along the bottom of the window. At rest it says how much work the
 * commit snapshot holds and lists the keys. Point at, focus or tap a dotted
 * number anywhere on the page and it prints that number's source instead:
 * one place for receipts, which never covers the text and never runs off a
 * narrow screen. On phones it only appears while a receipt is showing.
 */
export function StatusBar({ commits, months, snapshot }: Props) {
  const r = useSyncExternalStore(receipt.subscribe, receipt.get, receipt.getServer);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t?.closest?.(".fact, .status")) receipt.clear();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") receipt.clear();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="status" data-on={r ? "" : undefined}>
      {r ? (
        // Sighted readers only: a screen reader already has the source as the number's description.
        <div className="status-src" aria-hidden="true">
          <span className="status-lab">src</span>
          <b>{r.value}</b>
          <span className="status-arrow">←</span>
          <span className="status-text">{r.source}</span>
          {r.pinned && (
            <button type="button" tabIndex={-1} onClick={() => receipt.clear()}>
              <kbd>esc</kbd>
              <CloseIcon />
            </button>
          )}
        </div>
      ) : (
        <div className="status-idle">
          <Link href="/changelog/#activity">
            <b>{commits}</b> commits in {months} months
            <span className="status-dim"> · snapshot of {snapshot}</span>
          </Link>
          <p className="status-keys" aria-hidden="true">
            <span>
              <kbd>
                <span className="k-mac">⌘K</span>
                <span className="k-other">Ctrl K</span>
              </kbd>
              search
            </span>
            <span className="single">
              <kbd>/</kbd> search
            </span>
            <span className="single">
              <kbd>G</kbd>
              <kbd>P</kbd> projects
            </span>
            <span className="single">
              <kbd>G</kbd>
              <kbd>R</kbd> research
            </span>
            <span>dotted numbers show their source here</span>
          </p>
        </div>
      )}
    </div>
  );
}
