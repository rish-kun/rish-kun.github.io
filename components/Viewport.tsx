"use client";

import { useEffect, useState } from "react";

/** The reader's viewport, live, for the footer. Renders nothing until mounted. */
export default function Viewport() {
  const [size, setSize] = useState<string | null>(null);

  useEffect(() => {
    const read = () => setSize(`${window.innerWidth}×${window.innerHeight}`);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  if (!size) return null;
  return <span className="tnum">Viewport {size}</span>;
}
