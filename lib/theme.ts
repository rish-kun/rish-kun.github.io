/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** The desk colour behind the sheet, per theme. Keep in step with --canvas in globals.css. */
export const CANVAS = { light: "#f2f1ee", dark: "#151514" } as const;

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

/**
 * Browser chrome follows the site's theme, not only the system's: when a
 * theme is picked, every theme-color meta gets that theme's canvas; on
 * "system" each goes back to the colour for its own media query.
 */
export function syncThemeColor() {
  const theme = getTheme();
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes("dark") ? CANVAS.dark : CANVAS.light;
    meta.content = theme === "system" ? own : CANVAS[theme];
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

/** Inlined in <head> so the stored choice applies before first paint. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;
