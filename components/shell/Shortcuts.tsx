"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CHORDS, isTyping, keysEnabled } from "@/lib/keys";

/**
 * "G then a letter" jumps to a section (G P → Projects). Off when the
 * reader has turned single-key shortcuts off, while typing, and whenever a
 * dialog is open.
 */
export function Shortcuts() {
  const router = useRouter();

  useEffect(() => {
    let armed = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !keysEnabled() || isTyping(e.target)) return;
      if (document.querySelector("dialog[open]")) return;
      const key = e.key.toLowerCase();
      if (armed && Date.now() - armed < 1200 && CHORDS[key]) {
        e.preventDefault();
        armed = 0;
        router.push(CHORDS[key]);
        return;
      }
      armed = key === "g" ? Date.now() : 0;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}
