import { Icon } from "./Icon";

/** Kept for older call sites. New code uses <Icon name="…" /> directly. */
export function SearchIcon({ size = 16 }: { size?: number }) {
  return <Icon name="search" size={size} />;
}

export function MenuIcon() {
  return <Icon name="menu" size={18} />;
}

export function CloseIcon() {
  return <Icon name="close" size={18} />;
}
