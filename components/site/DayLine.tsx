"use client";

import { homes } from "@/content/site";
import { cx } from "@/lib/cx";
import { cityTime, useNow } from "@/lib/homes-time";

const HOURS = [0, 6, 12, 18, 24];

/**
 * The signature detail: one day drawn as a band (night, dawn, noon, dusk,
 * night) with a tick for each home at its local time. They are always
 * 3 h 30 min apart. Decorative, so hidden from assistive tech; the same
 * times are available as text in <HomeClocks />.
 * Without JavaScript the band and hours show and the ticks stay hidden.
 */
export function DayLine({ className }: { className?: string }) {
  const now = useNow();
  const pilani = now ? cityTime(now, homes.pilani.zone) : null;
  const tokyo = now ? cityTime(now, homes.tokyo.zone) : null;

  return (
    <div aria-hidden="true" className={cx("relative py-[30px]", className)}>
      <span className="absolute left-0 top-0.5 hidden text-[13px] leading-[18px] text-ink-3 sm:block">
        One day, both homes
      </span>
      <div className="dayband h-2.5 rounded-[1px]" />
      <Tick time={pilani} side="above">
        <span lang="hi" className="hi mr-1.5 text-[14px] leading-[18px] text-ink">
          {homes.pilani.native}
        </span>
      </Tick>
      <Tick time={tokyo} side="below">
        <span lang="ja" className="mr-1.5 font-serif text-[14px] font-medium leading-[18px] tracking-[0.04em] text-ink">
          {homes.tokyo.native}
        </span>
      </Tick>
      <div className="num absolute inset-x-0 top-[46px] h-5 text-[11.5px] leading-[18px] text-ink-3">
        {HOURS.map((h, i) => (
          <span
            key={h}
            style={{ left: `${(h / 24) * 100}%` }}
            className={cx(
              "absolute pt-[3px] before:absolute before:top-0 before:h-1 before:w-px before:bg-rule-2",
              i === 0 && "before:left-0",
              i === HOURS.length - 1 && "-translate-x-full before:right-0",
              i > 0 && i < HOURS.length - 1 && "-translate-x-1/2 before:left-1/2",
              i > 0 && i < HOURS.length - 1 && i !== 2 && "max-sm:hidden",
            )}
          >
            {String(h).padStart(2, "0")}
          </span>
        ))}
      </div>
    </div>
  );
}

function Tick({
  time,
  side,
  children,
}: {
  time: { text: string; pct: number } | null;
  side: "above" | "below";
  children: React.ReactNode;
}) {
  const pct = time?.pct ?? 0;
  /* Keep the label inside the band: it sits left of the tick unless the tick is near the start. */
  const flip = pct < 24;
  return (
    <div
      className={cx("daytick absolute top-[22px] h-[26px] w-px bg-ink", time ? "opacity-100" : "opacity-0")}
      style={{ left: `${pct.toFixed(2)}%` }}
    >
      <span
        className={cx(
          "num absolute whitespace-nowrap text-[13px] leading-[18px] text-ink-2",
          side === "above" ? "bottom-[22px]" : "top-[22px]",
          flip ? "left-2" : "right-2",
        )}
      >
        {children}
        {time?.text}
      </span>
    </div>
  );
}

/**
 * The day line at its smallest: a hairline under the header with two marks.
 * Pilani's mark rises above the line, Tokyo's hangs below.
 */
export function DayLineMini({ className }: { className?: string }) {
  const now = useNow();
  const pilani = now ? cityTime(now, homes.pilani.zone) : null;
  const tokyo = now ? cityTime(now, homes.tokyo.zone) : null;
  return (
    <div aria-hidden="true" className={cx("relative h-px bg-rule", className)}>
      {pilani ? (
        <span className="absolute bottom-0 h-[7px] w-px bg-ink-2" style={{ left: `${pilani.pct.toFixed(2)}%` }} />
      ) : null}
      {tokyo ? (
        <span className="absolute top-0 h-[7px] w-px bg-ink-2" style={{ left: `${tokyo.pct.toFixed(2)}%` }} />
      ) : null}
    </div>
  );
}
