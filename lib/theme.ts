/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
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
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Inlined in <head> so the stored choice applies before first paint. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;
