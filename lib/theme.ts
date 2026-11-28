/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** The page colour in each theme, for the browser chrome. Keep in step with --bg in app/globals.css. */
export const THEME_COLOR = { light: "#f7f3ea", dark: "#11131a" } as const;

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

/** Makes the browser chrome follow the chosen theme, not only the system's. */
export function syncThemeColor() {
  const theme = getTheme();
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    const own = (meta.getAttribute("media") ?? "").includes("dark") ? "dark" : "light";
    meta.setAttribute("content", THEME_COLOR[theme === "system" ? own : theme]);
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
  syncThemeColor();
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * Inlined in <head> so the stored choice applies before first paint. It
 * also marks the document as scripted: without the `js` class, receipts
 * that would open on a tap are printed in place instead.
 */
export const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}})()`;
