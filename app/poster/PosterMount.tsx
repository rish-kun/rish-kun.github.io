"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The poster is heavy art, so it loads after the plain page has painted and then slides in over it.
const Poster = dynamic(() => import("./Poster"), { ssr: false });

export default function PosterMount() {
  const [view, setView] = useState<"poster" | "plain" | null>(null);
  useEffect(() => {
    const sync = () => {
      const plain = window.location.hash === "#plain";
      if (plain) document.documentElement.dataset.view = "plain";
      setView(plain ? "plain" : "poster");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return view === "poster" ? <Poster /> : null;
}
