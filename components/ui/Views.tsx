"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export interface ViewDef {
  /** Also the value in the URL: ?view=<id>. */
  id: string;
  label: string;
  icon: IconName;
  /** Quiet text on the right while this view is open, e.g. "3 of 8". Must be computed. */
  note?: ReactNode;
}

interface Props {
  /** Names the database for screen readers: "Projects". */
  label: string;
  views: ViewDef[];
  /** One panel per view, in the same order. Render them on the server. */
  children: ReactNode[];
  /** Query parameter that holds the open view. Change it when a page has two databases. */
  param?: string;
}

/**
 * The view switcher of a database: tabs over panels that were all rendered
 * on the server. Without script the first view shows and the rest stay
 * hidden; with it, the open view is kept in the URL so a link can point at
 * "the table" or "the board".
 */
export function Views({ label, views, children, param = "view" }: Props) {
  const uid = useId();
  const [active, setActive] = useState(views[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get(param);
    if (wanted && views.some((v) => v.id === wanted)) setActive(wanted);
    // Only on mount: the URL is read once, then this component owns it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (id: string, focus = false) => {
    setActive(id);
    const url = new URL(window.location.href);
    if (id === views[0].id) url.searchParams.delete(param);
    else url.searchParams.set(param, id);
    window.history.replaceState(null, "", url);
    if (focus) tabs.current[views.findIndex((v) => v.id === id)]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const last = views.length - 1;
    const to =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (to < 0) return;
    e.preventDefault();
    select(views[to].id, true);
  };

  const current = views.find((v) => v.id === active) ?? views[0];

  return (
    <div className="db">
      <div className="db-bar">
        <div className="views" role="tablist" aria-label={`${label}: views`}>
          {views.map((v, i) => (
            <button
              key={v.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-t-${v.id}`}
              aria-selected={v.id === active}
              aria-controls={`${uid}-p-${v.id}`}
              tabIndex={v.id === active ? 0 : -1}
              onClick={() => select(v.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <Icon name={v.icon} size={14} />
              {v.label}
            </button>
          ))}
        </div>
        {current.note && <p className="db-note">{current.note}</p>}
      </div>
      {views.map((v, i) => (
        <div
          key={v.id}
          role="tabpanel"
          id={`${uid}-p-${v.id}`}
          aria-labelledby={`${uid}-t-${v.id}`}
          className="view"
          hidden={v.id !== active}
        >
          {children[i]}
        </div>
      ))}
    </div>
  );
}
