"use client";

import { Icon } from "@/components/ui/Icon";
import { usePalette } from "@/components/palette/PaletteProvider";
import { ModKey } from "./ModKey";

/** The search field in the sidebar and the drawer. It opens the palette; hover or focus warms it up. */
export function FindButton({ onOpen }: { onOpen?: () => void }) {
  const palette = usePalette();
  return (
    <button
      type="button"
      className="find"
      onClick={() => {
        onOpen?.();
        palette.open();
      }}
      onPointerEnter={palette.warm}
      onFocus={palette.warm}
      aria-keyshortcuts="Meta+K Control+K"
    >
      <Icon name="search" />
      <span>Search everything</span>
      <ModKey />
    </button>
  );
}
