/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** The page background in each theme; the browser chrome (`theme-color`) is kept in step with it. */
export const CANVAS = { light: "#ffffff", dark: "#0b0c0e" } as const;

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

const META_ID = "theme-color-explicit";

/**
 * The layout emits one theme-color meta per colour scheme, which is right
 * while the site follows the system. With an explicit choice, one more meta
 * with no media query goes first in <head>; browsers take the first match,
 * so the browser chrome follows the page even when the system setting
 * differs. It is a separate element so React's own metas are never touched.
 */
function syncThemeColor(theme: Theme) {
  let meta = document.getElementById(META_ID) as HTMLMetaElement | null;
  if (theme === "system") {
    meta?.remove();
    return;
  }
  if (!meta) {
    meta = document.createElement("meta");
    meta.id = META_ID;
    meta.name = "theme-color";
    document.head.prepend(meta);
  }
  meta.content = CANVAS[theme];
}

function apply(theme: Theme) {
  const root = document.documentElement;
  try {
    if (theme === "system") {
      delete root.dataset.theme;
      localStorage.removeItem(KEY);
    } else {
      root.dataset.theme = theme;
      localStorage.setItem(KEY, theme);
    }
  } catch {
    // Storage can be blocked; the attribute still applies for this visit.
  }
  syncThemeColor(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

type TransitionDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<unknown> } };

/** The theme most recently asked for, and the number of the transition that owns `data-vt`. */
let wanted: Theme | null = null;
let owner = 0;

/**
 * Changes the theme. Where the browser has view transitions, and the reader
 * has not asked for less motion, the two themes cross-fade over 200ms
 * instead of every colour snapping at once; `data-vt="theme"` on <html>
 * tells the stylesheet which transition this is (app/globals.css).
 *
 * Rapid changes: a newer transition skips the one before it. Each one only
 * clears `data-vt` if it is still the newest, so a superseded transition
 * finishing late cannot take the marker (and the cross-fade) away from the
 * one running now, and every update applies the latest choice, so the last
 * click always wins whatever order the callbacks run in.
 */
export function setTheme(theme: Theme) {
  const root = document.documentElement;
  const doc = document as TransitionDocument;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const id = ++owner;
  wanted = theme;
  const done = () => {
    if (id === owner) delete root.dataset.vt;
  };
  if (!doc.startViewTransition || still || (theme === getTheme() && !root.dataset.vt)) {
    done();
    apply(theme);
    return;
  }
  root.dataset.vt = "theme";
  try {
    doc.startViewTransition(() => apply(wanted ?? theme)).finished.then(done, done);
  } catch {
    done();
    apply(theme);
  }
}

/**
 * Inlined in <head> so the stored choice applies before first paint. It also
 * marks Apple devices (data-os) so shortcut hints can say ⌘K or Ctrl K, and
 * adds the explicit theme-color meta described above.
 */
export const themeScript = `(function(){var d=document,r=d.documentElement;try{r.dataset.os=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent)?"mac":"other"}catch(e){}try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark"){r.dataset.theme=t;var m=d.createElement("meta");m.id="${META_ID}";m.name="theme-color";m.content=t==="dark"?"${CANVAS.dark}":"${CANVAS.light}";d.head.prepend(m)}}catch(e){}})()`;
