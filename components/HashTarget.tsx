"use client";

import { useEffect } from "react";

/**
 * Opens the "How it works" disclosure of the project named in the URL hash,
 * so links from the home page land on an expanded entry.
 */
export default function OpenDetailsFromHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const details = document.getElementById(id)?.querySelector("details");
      if (details) details.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  return null;
}
