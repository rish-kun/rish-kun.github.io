"use client";

/**
 * Light/dark toggle. The site follows the system until the toggle is used.
 * A choice is stored in localStorage and applied before paint by the inline
 * script in app/layout.tsx; choosing the system's own value clears the override,
 * so the site goes back to following the system.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.dataset.theme ?? (systemDark ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      if (next === (systemDark ? "dark" : "light")) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      /* storage can be unavailable; the choice then lasts for this page only */
    }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Switch between light and dark theme">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="8" cy="8" r="5.3" />
        <path d="M8 2.7v10.6A5.3 5.3 0 0 0 8 2.7Z" fill="currentColor" />
      </svg>
    </button>
  );
}

/** Runs in <head> before first paint so a stored choice never flashes. */
export const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;
