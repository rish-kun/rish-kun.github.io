"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";

type Theme = "light" | "dark";

const systemTheme = (): Theme =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

const currentTheme = (): Theme => {
  const set = document.documentElement.getAttribute("data-theme");
  return set === "light" || set === "dark" ? set : systemTheme();
};

/**
 * Theme as place: 昼 Pilani (light) / 夜 Tokyo (dark).
 * Follows the system until one is chosen. Choosing the same theme the system
 * already uses clears the stored choice, so the site follows the system again.
 * Which half looks active is pure CSS (see .place-day / .place-night).
 */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const sync = () => setTheme(currentTheme());
    const id = requestAnimationFrame(sync);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(id);
      media.removeEventListener("change", sync);
    };
  }, []);

  const choose = (next: Theme) => {
    const root = document.documentElement;
    try {
      if (next === systemTheme()) {
        root.removeAttribute("data-theme");
        localStorage.removeItem("theme");
      } else {
        root.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
      }
    } catch {
      root.setAttribute("data-theme", next);
    }
    setTheme(next);
  };

  const half = "flex items-center gap-[5px] px-[9px] py-[3px] transition-colors duration-fast ease-site";
  const kanji = "font-serif text-[12px] font-medium leading-[18px]";

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="no-print flex overflow-hidden rounded border border-rule-2 text-[12.5px] leading-[18px]"
    >
      <button
        type="button"
        onClick={() => choose("light")}
        aria-pressed={theme === null ? undefined : theme === "light"}
        aria-label="Light theme: Pilani by day"
        className={cx(half, "place-day")}
      >
        <span lang="ja" className={kanji} aria-hidden="true">
          昼
        </span>
        <span aria-hidden="true" className="max-[400px]:hidden">
          Pilani
        </span>
      </button>
      <button
        type="button"
        onClick={() => choose("dark")}
        aria-pressed={theme === null ? undefined : theme === "dark"}
        aria-label="Dark theme: Tokyo by night"
        className={cx(half, "place-night")}
      >
        <span lang="ja" className={kanji} aria-hidden="true">
          夜
        </span>
        <span aria-hidden="true" className="max-[400px]:hidden">
          Tokyo
        </span>
      </button>
    </div>
  );
}

/**
 * Runs before paint so a stored choice never flashes.
 * `?theme=light|dark` overrides for one page view (previews, screenshots).
 */
export const themeScript = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("theme"),t=q==="light"||q==="dark"?q:localStorage.getItem("theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t)}catch(e){}})()`;
