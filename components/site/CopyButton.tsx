"use client";

import { useRef, useState } from "react";

/** “Copy” → “Copied” for 1.6s. Falls back silently if the clipboard is blocked. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* no clipboard permission: the address is selectable text beside the button */
    }
  }

  return (
    <button type="button" className="btn" onClick={copy} aria-label={`Copy ${value}`}>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
