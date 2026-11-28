"use client";

import { useEffect, useState } from "react";

/** Minutes past midnight in Pilani (IST, UTC+5:30). */
function istMinutes(d = new Date()) {
  return (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440;
}

function useIst() {
  const [mins, setMins] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMins(istMinutes());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return mins;
}

export function PilaniClock() {
  const mins = useIst();
  const text =
    mins == null
      ? "--:--"
      : `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  return (
    <span className="clock">
      Pilani <span className="num" suppressHydrationWarning>{text}</span>
      <span className="sr-only"> India Standard Time</span>
    </span>
  );
}

/* A shoji's light on the wall. Lit cells are drawn; the kumiko bars are the
 * gaps between them. The patch leans with the hour in Pilani: morning light
 * from the east, evening light from the west, a faint moon at night. */
const COLS = 4;
const ROWS = 6;
const BAR = 9;
const PW = 460;
const PH = 640;

export default function WindowLight() {
  const mins = useIst();
  const h = mins == null ? 12 : mins / 60;
  const day = h >= 6.5 && h < 18.5;
  const t = day ? (h - 6.5) / 12 : 0.62;
  const skew = -26 + 52 * t;
  const shift = (t - 0.5) * 14;
  const cw = (PW - BAR * (COLS + 1)) / COLS;
  const ch = (PH - BAR * (ROWS + 1)) / ROWS;
  const cells = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={BAR + c * (cw + BAR)}
          y={BAR + r * (ch + BAR)}
          width={cw}
          height={ch}
        />,
      );
  return (
    <div
      className="window"
      data-day={day ? "day" : "night"}
      data-ready={mins != null ? "" : undefined}
      aria-hidden
      style={
        {
          "--skew": `${skew.toFixed(2)}deg`,
          "--shift": `${shift.toFixed(2)}%`,
        } as React.CSSProperties
      }
    >
      <svg viewBox={`0 0 ${PW} ${PH}`} preserveAspectRatio="none">
        <g className="window-cells">{cells}</g>
      </svg>
    </div>
  );
}
