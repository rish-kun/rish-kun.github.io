"use client";

import dynamic from "next/dynamic";

// The painting is a lot of SVG; it arrives after the cover is already on screen.
const Atlas = dynamic(() => import("./world/Atlas"), { ssr: false });

export default function AtlasLoader() {
  return <Atlas />;
}
