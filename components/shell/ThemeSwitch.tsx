"use client";

import { useEffect, useState } from "react";
import { getTheme, setTheme, syncThemeColor, THEME_EVENT, type Theme } from "@/lib/theme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/**
 * System / Light / Dark. The pressed look comes from CSS reading
 * <html data-theme>, so it is correct before hydration; state here only
 * keeps aria-pressed in step.
 */
export function ThemeSwitch() {
  const [theme, setLocal] = useState<Theme | null>(null);

  useEffect(() => {
    const sync = () => setLocal(getTheme());
    sync();
    syncThemeColor();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  return (
    <div className="theme" role="group" aria-label="Theme">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          data-value={o.value}
          aria-pressed={theme === null ? undefined : theme === o.value}
          onClick={() => setTheme(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
