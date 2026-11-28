"use client";

import { useEffect, useState } from "react";
import { KEYS_EVENT, keysEnabled, setKeys } from "@/lib/keys";
import { getTheme, setTheme, syncThemeColorNow, THEME_EVENT, type Theme } from "@/lib/theme";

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
    syncThemeColorNow();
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

/**
 * Turns the single-key shortcuts ("/" and G then a letter) off or on.
 * ⌘K / Ctrl+K is not affected. Like the theme, the look comes from
 * <html data-keys>, so it is right before hydration.
 */
export function KeysSwitch() {
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setOn(keysEnabled());
    sync();
    window.addEventListener(KEYS_EVENT, sync);
    return () => window.removeEventListener(KEYS_EVENT, sync);
  }, []);

  return (
    <button
      type="button"
      className="keys"
      role="switch"
      aria-checked={on ?? true}
      onClick={() => setKeys(!keysEnabled())}
    >
      <span>Single-key shortcuts</span>
      <span className="keys-state" aria-hidden="true" />
    </button>
  );
}
