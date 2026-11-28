"use client";

import { useEffect, useState } from "react";

/** "⌘K" on Apple keyboards, "Ctrl K" elsewhere. Hidden by CSS where there is no keyboard to press. */
export function ModKey() {
  const [mac, setMac] = useState(true);
  useEffect(() => {
    setMac(/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent));
  }, []);
  return (
    <kbd className="modk" aria-hidden="true">
      {mac ? "⌘K" : "Ctrl K"}
    </kbd>
  );
}
