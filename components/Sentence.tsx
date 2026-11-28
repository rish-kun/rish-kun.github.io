"use client";

import { useEffect, useRef, useState } from "react";
import Slot from "@/components/Slot";
import { config } from "@/config";

const { what, where } = config.sentence;
const ROTATE_MS = 5200;

/**
 * The hero: one sentence with two slots. Each slot is a button that swaps to
 * its next value. The first slot also turns over on its own until the reader
 * touches either slot, scrolls past the hero, or prefers reduced motion.
 */
export default function Sentence() {
  const [whatIndex, setWhatIndex] = useState(0);
  const [whereIndex, setWhereIndex] = useState(0);
  const touched = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (touched.current || document.hidden) return;
      if (window.scrollY > window.innerHeight * 0.5) return;
      setWhatIndex((i) => (i + 1) % what.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const nextWhat = () => {
    touched.current = true;
    setWhatIndex((i) => (i + 1) % what.length);
  };
  const nextWhere = () => {
    touched.current = true;
    setWhereIndex((i) => (i + 1) % where.length);
  };

  return (
    <h1 className="sentence">
      {config.name} is{" "}
      <Slot valueKey={whatIndex} onSwap={nextWhat} title="Swap" describedBy="slot-hint">
        {what[whatIndex]}
      </Slot>{" "}
      in{" "}
      <Slot valueKey={whereIndex} onSwap={nextWhere} title="Zoom out" describedBy="slot-hint">
        {where[whereIndex]}
      </Slot>
      .
      <span id="slot-hint" className="sr-only">
        Press to swap this part of the sentence.
      </span>
    </h1>
  );
}
