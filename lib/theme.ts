/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** The page background in each theme; the browser chrome (`theme-color`) is kept in step with it. */
export const CANVAS = { light: "#faf9f6", dark: "#121110" } as const;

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

export function setTheme(theme: Theme) {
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

/**
 * Inlined in <head> so the stored choice applies before first paint. It also
 * marks Apple devices (data-os) so shortcut hints can say ⌘K or Ctrl K, and
 * adds the explicit theme-color meta described above.
 */
export const themeScript = `(function(){var d=document,r=d.documentElement;try{r.dataset.os=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent)?"mac":"other"}catch(e){}try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark"){r.dataset.theme=t;var m=d.createElement("meta");m.id="${META_ID}";m.name="theme-color";m.content=t==="dark"?"${CANVAS.dark}":"${CANVAS.light}";d.head.prepend(m)}}catch(e){}})()`;
