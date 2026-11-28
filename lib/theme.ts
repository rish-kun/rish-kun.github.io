/** Theme: follow the system unless the reader picks one. Browser only. */
export type Theme = "system" | "light" | "dark";

export const THEME_EVENT = "themechange";
const KEY = "theme";

/** The page colour per theme, for <meta name="theme-color">. Keep in step with --bg in globals.css. */
export const THEME_COLOR = { light: "#fbfbfa", dark: "#08090a" } as const;

export function getTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

/** Browser chrome follows the site's choice, not only the OS (the two can differ). */
function syncThemeColor(theme: Theme) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    const own = m.media.includes("dark") ? THEME_COLOR.dark : THEME_COLOR.light;
    m.content = theme === "system" ? own : THEME_COLOR[theme];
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
  syncThemeColor(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * Inlined in <head> so everything a stored choice affects is right before
 * first paint: the theme, whether single-key shortcuts are off (lib/keys.ts),
 * and which modifier key the search hint should name.
 */
export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")d.dataset.theme=t;if(localStorage.getItem("keys")==="off")d.dataset.keys="off"}catch(e){}if(!/Mac|iPhone|iPad/.test(navigator.platform||""))d.dataset.os="other"})()`;

/** Runs once after hydration so the theme-color metas match a stored choice. */
export function syncThemeColorNow() {
  syncThemeColor(getTheme());
}
