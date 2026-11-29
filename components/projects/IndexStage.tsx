"use client";

import { useState, type ReactNode } from "react";

export interface IndexItem {
  key: string;
  /** The row: the project's name (the link), its line and its receipts. */
  row: ReactNode;
  /** The preview shown beside the list while this row is focused. Decoration: everything it says is on the row or the project's page. */
  pane: ReactNode;
}

export interface IndexGroup {
  /** Anchor of the group's heading. */
  id?: string;
  title?: string;
  /** One quiet line after the title: what the rows under it have in common. */
  note?: string;
  items: IndexItem[];
}

/**
 * The state behind <ProjectIndex>: which row the preview follows. A row
 * takes it when the pointer enters it or keyboard focus lands in it, and
 * keeps it until another row does, so the preview never falls back while
 * the pointer crosses the gap to it. Touch does not move it: where the
 * main input cannot hover (phones, tablets, however wide) the list is one
 * column, the rows keep their covers, and the preview is not shown.
 *
 * Every pane is in the document and stacked in one cell, so the stage is as
 * tall as the tallest and switching never moves the page.
 */
export function IndexStage({ groups, label }: { groups: IndexGroup[]; label: string }) {
  const items = groups.flatMap((g) => g.items);
  const [active, setActive] = useState(items[0]?.key);

  return (
    <div className="pix-box">
      <div className="pix">
        <div className="pix-lists">
          {groups.map((g, n) => (
            <div className="pix-group" key={g.id ?? n}>
              {g.title && (
                <div className="pix-group-h">
                  <h2 id={g.id}>{g.title}</h2>
                  {g.note && <p>{g.note}</p>}
                </div>
              )}
              <ul className="pix-list" aria-label={g.title ?? label}>
                {g.items.map((it) => (
                  <li
                    key={it.key}
                    data-active={it.key === active || undefined}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" || e.pointerType === "pen") setActive(it.key);
                    }}
                    onFocus={() => setActive(it.key)}
                  >
                    {it.row}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pix-stage" aria-hidden="true">
          <div className="pix-stage-in">
            {items.map((it) => (
              <div className="pix-slot" key={it.key} data-active={it.key === active || undefined}>
                {it.pane}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
