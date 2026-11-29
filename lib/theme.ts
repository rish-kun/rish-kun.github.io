/**
 * Theme. Night shift is dark-first: with no saved choice the site is dark,
 * whatever the system says. The reader can pick Light, or System to follow
 * the OS. <html data-theme> always carries one of the three values; the
 * server renders the default and the inline script below swaps in a saved
 * choice before first paint. Browser only, apart from the constants.
 */
export type Theme = "system" | "light" | "dark";

/** What a first-time visitor gets. Change this one word to "system" to follow the OS by default. */
export const DEFAULT_THEME = "dark" as Theme;

export const THEME_EVENT = "themechange";
const KEY = "theme";
const THEMES: readonly Theme[] = ["system", "light", "dark"];

/** The page background in each theme; the browser chrome (`theme-color`) is kept in step with it. */
export const CANVAS = { light: "#ffffff", dark: "#0a0a0b" } as const;

const SCHEME = { light: "(prefers-color-scheme: light)", dark: "(prefers-color-scheme: dark)" } as const;

/** theme-color metas for a theme: one fixed colour, or a pair that follows the system. */
const colorsFor = (theme: Theme): { content: string; media?: string }[] =>
  theme === "system"
    ? [
        { content: CANVAS.light, media: SCHEME.light },
        { content: CANVAS.dark, media: SCHEME.dark },
      ]
    : [{ content: CANVAS[theme] }];

/** For the layout's `viewport.themeColor`: the default theme's browser-chrome colour. */
export const defaultThemeColor: string | { color: string; media: string }[] =
  DEFAULT_THEME === "system"
    ? [
        { color: CANVAS.light, media: SCHEME.light },
        { color: CANVAS.dark, media: SCHEME.dark },
      ]
    : CANVAS[DEFAULT_THEME];

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme as Theme | undefined;
  return t && THEMES.includes(t) ? t : DEFAULT_THEME;
}

const META_ATTR = "data-theme-color";

/**
 * The layout emits theme-color for the default theme. A different choice
 * adds its own metas first in <head>; browsers take the first match, so the
 * browser chrome follows the page. They are separate elements so React's
 * own metas are never touched.
 */
function syncThemeColor(theme: Theme) {
  document.querySelectorAll(`meta[${META_ATTR}]`).forEach((m) => m.remove());
  if (theme === DEFAULT_THEME) return;
  for (const c of colorsFor(theme).reverse()) {
    const meta = document.createElement("meta");
    meta.setAttribute(META_ATTR, "");
    meta.name = "theme-color";
    meta.content = c.content;
    if (c.media) meta.media = c.media;
    document.head.prepend(meta);
  }
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    if (theme === DEFAULT_THEME) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked; the attribute still applies for this visit.
  }
  syncThemeColor(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * Inlined in <head> so the saved choice applies before first paint. It also
 * marks Apple devices (data-os) so shortcut hints can say ⌘K or Ctrl K, and
 * adds the theme-color metas described above. `?theme=light|dark|system` on
 * any address shows that theme for the visit without saving it (previews,
 * screenshots).
 */
export const themeScript = `(function(){var d=document,r=d.documentElement,ok=function(v){return v==="light"||v==="dark"||v==="system"},t=null;try{r.dataset.os=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent)?"mac":"other"}catch(e){}try{t=new URLSearchParams(location.search).get("theme")}catch(e){}try{if(!ok(t))t=localStorage.getItem("${KEY}")}catch(e){}if(!ok(t))t="${DEFAULT_THEME}";r.dataset.theme=t;if(t!=="${DEFAULT_THEME}"){var a=t==="system"?[["${CANVAS.dark}","${SCHEME.dark}"],["${CANVAS.light}","${SCHEME.light}"]]:[[t==="dark"?"${CANVAS.dark}":"${CANVAS.light}"]];for(var i=0;i<a.length;i++){var m=d.createElement("meta");m.setAttribute("${META_ATTR}","");m.name="theme-color";m.content=a[i][0];if(a[i][1])m.media=a[i][1];d.head.prepend(m)}}})()`;
