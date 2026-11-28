"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import type { IndexStatus } from "./PaletteProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SearchItem[] | null;
  status: IndexStatus;
  retry: () => void;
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
 * The ⌘K dialog, set like the handbook's index: address, title, a dotted
 * leader, detail. A native <dialog> gives the focus trap, Esc and the top
 * layer; the list follows the ARIA combobox pattern, so focus stays in the
 * input while the arrows move the selection. Typing an address ("1.2",
 * "4.3") goes to that section.
 */
export function CommandPalette({ open, onClose, index, status, retry, initialQuery }: Props) {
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
      const done = () => {
        setNotice("Copied to the clipboard");
        window.setTimeout(onClose, 900);
      };
      // If the clipboard is blocked, leave the address on screen to select by hand.
      const failed = () => setNotice(email);
      if (navigator.clipboard) void navigator.clipboard.writeText(email).then(done).catch(failed);
      else failed();
      return;
    }
    if (item.action === "print") {
      onClose();
      window.setTimeout(() => window.print(), 80);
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
    } else if (e.key === "Enter" && active) {
      e.preventDefault();
      run(active);
    }
  };

  const count = index ? `${index.length} entries, indexed at build` : "";

  return (
    <dialog
      ref={dialog}
      className="kp"
      aria-label="Search the handbook"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="kp-in">
        <SearchIcon size={17} />
        <input
          ref={input}
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search, or type a section number like 1.2"
          aria-label="Search projects, research, numbers and section numbers"
          role="combobox"
          aria-expanded="true"
          aria-controls="kp-list"
          aria-autocomplete="list"
          aria-activedescendant={active ? `kp-${active.id}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="button" className="kp-x" onClick={onClose} aria-label="Close search">
          <CloseIcon />
        </button>
      </div>

      <div className="kp-list" id="kp-list" role="listbox" aria-label="Results" ref={list}>
        {!index && status !== "error" && (
          <p className="kp-empty" role="status">
            Loading the index…
          </p>
        )}
        {!index && status === "error" && (
          <div className="kp-empty" role="alert">
            <p>The index didn’t load. The pages are all still here.</p>
            <p className="kp-recover">
              <button type="button" className="lnk" onClick={() => retry()}>
                Try again
              </button>
              <Link className="lnk" href="/projects/" onClick={onClose}>
                Projects
              </Link>
              <Link className="lnk" href="/research/" onClick={onClose}>
                Research
              </Link>
              <Link className="lnk" href="/about/" onClick={onClose}>
                About
              </Link>
            </p>
          </div>
        )}
        {index && flat.length === 0 && (
          <p className="kp-empty" role="status">
            Nothing matches “{query}”. Try a project name, a tool, a number, or a section like 2.1.
          </p>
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
                <span className="kp-n">{item.no}</span>
                <b>
                  <Marked text={item.title} query={query} />
                </b>
                <span className="kp-d" aria-hidden="true" />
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
        <span className="kp-keys" aria-hidden="true">
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span className="kp-keys" aria-hidden="true">
          <kbd>↵</kbd> open
        </span>
        <span className="kp-keys" aria-hidden="true">
          <kbd>esc</kbd> close
        </span>
        <span role="status" className={notice ? "kp-note on" : "kp-note"}>
          {notice ?? count}
        </span>
      </div>
    </dialog>
  );
}
