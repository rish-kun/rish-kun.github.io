"use client";

/**
 * Follows the system theme until the reader chooses otherwise. A choice that
 * matches the system setting is forgotten again, so the site goes back to
 * following the system. The no-flash script in app/layout.tsx applies a
 * stored choice before first paint.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const current = root.dataset.theme === "dark" || root.dataset.theme === "light" ? root.dataset.theme : system;
    const next = current === "dark" ? "light" : "dark";
    try {
      if (next === system) {
        delete root.dataset.theme;
        localStorage.removeItem("theme");
      } else {
        root.dataset.theme = next;
        localStorage.setItem("theme", next);
      }
    } catch {
      root.dataset.theme = next;
    }
  }

  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-label="Switch between light and dark theme">
      <span className="disc" aria-hidden="true" />
      <span className="sr-only-sm">Theme</span>
    </button>
  );
}

/** Inline script for <head>: applies a stored theme choice before first paint. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
