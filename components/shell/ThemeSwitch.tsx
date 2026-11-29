"use client";

import { useEffect, useState } from "react";
import { getTheme, setTheme, THEME_EVENT, type Theme } from "@/lib/theme";
import { Icon, type KitIconName } from "@/components/kit/Icon";

const OPTIONS: { value: Theme; label: string; icon: KitIconName }[] = [
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "light", label: "Light", icon: "sun" },
  { value: "system", label: "System", icon: "sys" },
];

/**
 * Dark / Light / System. The pressed look comes from CSS reading
 * <html data-theme>, so it is correct before hydration; state here only
 * keeps aria-pressed in step.
 */
export function ThemeSwitch() {
  const [theme, setLocal] = useState<Theme | null>(null);

  useEffect(() => {
    const sync = () => setLocal(getTheme());
    sync();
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
          <Icon name={o.icon} size={13} />
          {o.label}
        </button>
      ))}
    </div>
  );
}
