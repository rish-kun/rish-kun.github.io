"use client";

/**
 * Theme follows the system until the toggle is used. The choice is stored as
 * localStorage.theme; choosing the same theme the system already has clears the
 * override, so the site goes back to following the system.
 * The no-flash script that applies it before paint is in app/layout.tsx.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const current = root.dataset.theme ?? system;
    const next = current === "dark" ? "light" : "dark";

    root.classList.add("theme-switching");
    if (next === system) {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = next;
    }
    try {
      if (next === system) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      /* private mode: the choice simply lasts for this page */
    }
    // Two frames: one to apply the new colours without transitions, one to restore them.
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  }

  return (
    <button type="button" className="theme mono" onClick={toggle} aria-label="Switch between light and dark theme">
      <i aria-hidden="true" />
      <span>Theme</span>
    </button>
  );
}
