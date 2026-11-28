/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** Paper colour per theme, for the browser chrome (<meta name="theme-color">). */
export const THEME_COLOR = { light: "#ffffff", dark: "#131517" } as const;

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

/** Keep the browser chrome on the paper colour when the site and the OS disagree. */
function syncChrome(theme: Theme) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const media = meta.getAttribute("media") ?? "";
    const system = media.includes("dark") ? THEME_COLOR.dark : THEME_COLOR.light;
    meta.content = theme === "system" ? system : THEME_COLOR[theme];
  });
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
  syncChrome(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * Inlined in <head> so the stored choice applies before first paint. It
 * also points both theme-color metas at the chosen paper once they exist.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;var c=t==="dark"?"${THEME_COLOR.dark}":"${THEME_COLOR.light}";var f=function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c})};f();document.addEventListener("DOMContentLoaded",f)}}catch(e){}})()`;
