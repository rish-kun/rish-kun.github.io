/**
 * Single-key shortcuts ("/" for search, G then a letter to jump). They can
 * be turned off, because a bare letter key gets in the way of speech input
 * and some assistive tools. ⌘K / Ctrl+K always works. Browser only.
 */
export const KEYS_EVENT = "keyschange";
const KEY = "keys";

/** G, then one of these. Shown beside the sidebar links. */
export const CHORDS: Record<string, string> = {
  h: "/",
  c: "/changelog/",
  p: "/projects/",
  r: "/research/",
  a: "/about/",
};

export const keysEnabled = () => document.documentElement.dataset.keys !== "off";

export function setKeys(on: boolean) {
  const root = document.documentElement;
  try {
    if (on) {
      delete root.dataset.keys;
      localStorage.removeItem(KEY);
    } else {
      root.dataset.keys = "off";
      localStorage.setItem(KEY, "off");
    }
  } catch {
    // Storage can be blocked; the attribute still applies for this visit.
  }
  window.dispatchEvent(new Event(KEYS_EVENT));
}

export const isTyping = (el: EventTarget | null) => {
  const t = el as HTMLElement | null;
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};
