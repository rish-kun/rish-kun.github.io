"use client";

import { homes } from "@/content/site";
import { cx } from "@/lib/cx";
import { cityTime, useNow } from "@/lib/homes-time";

/**
 * Each home written once in its own script, with its local time.
 * The times fill in after hydration; before that the names stand alone.
 */
export function HomeClocks({ className }: { className?: string }) {
  const now = useNow();
  const rows = [homes.tokyo, homes.pilani].map((home) => ({
    home,
    time: now ? cityTime(now, home.zone).text : null,
  }));

  return (
    <aside aria-label="Local time in my two homes" className={cx("max-w-[420px] md:max-w-[200px]", className)}>
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3">
        {rows.map(({ home, time }) => (
          <div key={home.label} className="contents">
            <dt>
              <span
                lang={home.lang}
                className={cx(
                  "block text-[22px] leading-7 text-ink",
                  home.lang === "ja" ? "font-serif font-medium tracking-[0.04em]" : "hi",
                )}
              >
                {home.native}
              </span>
              <span className="block text-[12.5px] leading-[18px] text-ink-3">
                {home.label} · {home.abbr}
              </span>
            </dt>
            <dd className="num text-right font-serif text-[22px] leading-7 text-ink">
              {time ? <time>{time}</time> : <span className="text-rule-2">––:––</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 border-t border-rule pt-3 text-[13px] leading-5 text-ink-3">
        Two homes, always 3 h 30 min apart.
        <span lang="ja" className="ja ml-[0.55em] text-[12px]">
          時差 3時間30分
        </span>
      </p>
    </aside>
  );
}
