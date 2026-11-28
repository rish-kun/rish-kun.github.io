import type { CSSProperties } from "react";
import s from "./figures.module.css";

export type StripCell = {
  /** The small mono line above the name. */
  where: string;
  name: string;
  what: string;
  /** Draw the dashed accent boundary on this cell's left edge. */
  cross?: boolean;
  /** Set the mono line in the accent. */
  hot?: boolean;
};

/** A row of labelled cells; reflows to two columns on phones. */
export function Strip({ cells, label }: { cells: StripCell[]; label: string }) {
  return (
    <ol className={s.strip} style={{ "--cells": cells.length } as CSSProperties} aria-label={label}>
      {cells.map((c) => (
        <li key={c.name} className={[c.cross ? s.cross : "", c.hot ? s.hot : ""].join(" ").trim() || undefined}>
          <span className={s.where}>{c.where}</span>
          <span className={s.name}>{c.name}</span>
          <span className={s.what}>{c.what}</span>
        </li>
      ))}
    </ol>
  );
}
