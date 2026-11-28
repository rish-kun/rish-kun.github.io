"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { SearchIcon } from "@/components/ui/Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SearchItem[] | null;
  initialQuery: string;
}

function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((run, i) => (run.hit ? <mark key={i}>{run.text}</mark> : run.text))}
    </>
  );
}

/**
 * The ⌘K dialog. A native <dialog> gives the focus trap, Esc and the top
 * layer; the list follows the ARIA combobox pattern, so focus stays in the
 * input while the arrows move the selection.
 */
export function CommandPalette({ open, onClose, index, initialQuery }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setQuery(initialQuery);
      setSelected(0);
      setNotice(null);
      el.showModal();
      input.current?.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open, initialQuery]);

  const groups = useMemo(() => (index ? searchIndex(index, query) : []), [index, query]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const active = flat[Math.min(selected, flat.length - 1)];

  useEffect(() => {
    if (!active) return;
    list.current?.querySelector(`[data-id="${active.id}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (item: SearchItem) => {
    if (item.action === "copy-email") {
      const email = item.subtitle ?? "";
      void navigator.clipboard
        ?.writeText(email)
        .then(() => setNotice("Copied to the clipboard"))
        .catch(() => setNotice(email));
      window.setTimeout(onClose, 900);
      return;
    }
    if (item.action?.startsWith("theme-")) {
      setTheme(item.action.slice(6) as "system" | "light" | "dark");
      onClose();
      return;
    }
    const href = item.href;
    if (!href) return;
    onClose();
    if (/^https?:\/\//.test(href) || /\.pdf$/.test(href)) window.open(href, "_blank", "noopener,noreferrer");
    else if (href.startsWith("mailto:")) window.location.href = href;
    else router.push(href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = flat.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (s >= last ? 0 : s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => (s <= 0 ? last : s - 1));
    } else if (e.key === "Home" && flat.length) {
      e.preventDefault();
      setSelected(0);
    } else if (e.key === "End" && flat.length) {
      e.preventDefault();
      setSelected(last);
    } else if (e.key === "Enter" && active) {
      e.preventDefault();
      run(active);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="kp"
      aria-label="Search everything"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="kp-in">
        <SearchIcon size={17} />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects, research, numbers…"
          aria-label="Search projects, research and numbers"
          role="combobox"
          aria-expanded="true"
          aria-controls="kp-list"
          aria-autocomplete="list"
          aria-activedescendant={active ? `kp-${active.id}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <kbd aria-hidden="true">esc</kbd>
      </div>

      <div className="kp-list" id="kp-list" role="listbox" aria-label="Results" ref={list}>
        {!index && <p className="kp-empty">Loading the index…</p>}
        {index && flat.length === 0 && (
          <p className="kp-empty">Nothing matches “{query}”. Try a project name, a tool, or a number.</p>
        )}
        {groups.map((g) => (
          <div key={g.group} role="group" aria-label={g.group}>
            <div className="kp-g" aria-hidden="true">
              {g.group}
            </div>
            {g.items.map((item) => (
              <div
                key={item.id}
                id={`kp-${item.id}`}
                data-id={item.id}
                data-group={item.group}
                className="kp-i"
                role="option"
                aria-selected={item.id === active?.id}
                onPointerMove={() => {
                  const i = flat.indexOf(item);
                  if (i !== selected) setSelected(i);
                }}
                onClick={() => run(item)}
              >
                <b>
                  <Marked text={item.title} query={query} />
                </b>
                {item.subtitle && (
                  <span className="sub">
                    <Marked text={item.subtitle} query={query} />
                  </span>
                )}
                {item.hint && <span className="hint">{item.hint}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="kp-f">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>↵</kbd> open
        </span>
        <span role="status">{notice ?? (index ? `${index.length} entries, indexed at build` : "")}</span>
      </div>
    </dialog>
  );
}
