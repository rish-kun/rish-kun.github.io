"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { keysEnabled, setKeys } from "@/lib/keys";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SearchItem[] | null;
  /** The index request failed and nothing is loaded. */
  failed: boolean;
  retry: () => Promise<SearchItem[]>;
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
export function CommandPalette({ open, onClose, index, failed, retry, initialQuery }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  /** Shown as selectable text when the clipboard is not available. */
  const [manual, setManual] = useState<string | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setQuery(initialQuery);
      setSelected(0);
      setNotice(null);
      setManual(null);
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

  const go = (href: string) => {
    onClose();
    if (/^https?:\/\//.test(href) || /\.pdf$/.test(href)) window.open(href, "_blank", "noopener,noreferrer");
    else if (href.startsWith("mailto:")) window.location.href = href;
    else router.push(href);
  };

  const run = (item: SearchItem) => {
    if (item.action === "copy-email") {
      const email = item.subtitle ?? "";
      const fallback = () => {
        setNotice("Copying isn’t available here. Select the address:");
        setManual(email);
      };
      if (!navigator.clipboard) return fallback();
      void navigator.clipboard
        .writeText(email)
        .then(() => {
          setManual(null);
          setNotice(`Copied ${email}`);
          window.setTimeout(onClose, 1100);
        })
        .catch(fallback);
      return;
    }
    if (item.action === "keys-toggle") {
      const on = !keysEnabled();
      setKeys(on);
      setNotice(on ? "Single-key shortcuts are on" : "Single-key shortcuts are off");
      return;
    }
    if (item.action?.startsWith("theme-")) {
      setTheme(item.action.slice(6) as "system" | "light" | "dark");
      onClose();
      return;
    }
    if (item.href) go(item.href);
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
    // Home, End and the other caret keys are left to the input.
  };

  const idle = index ? `${index.length} entries, indexed at build` : "";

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
        <button type="button" className="kp-x" aria-label="Close search" onClick={onClose}>
          <kbd aria-hidden="true">esc</kbd>
          <CloseIcon />
        </button>
      </div>

      <div className="kp-list" id="kp-list" role="listbox" aria-label="Results" ref={list}>
        {!index && !failed && (
          <p className="kp-empty" role="status">
            Loading the index…
          </p>
        )}
        {!index && failed && (
          <div className="kp-empty" role="alert">
            <p>The search index didn’t load.</p>
            <p className="kp-recover">
              <button type="button" className="btn btn-s" onClick={() => void retry()}>
                Try again
              </button>
              <a
                className="lnk"
                href="/projects/"
                onClick={(e) => {
                  e.preventDefault();
                  go("/projects/");
                }}
              >
                Projects
              </a>
              <a
                className="lnk"
                href="/research/"
                onClick={(e) => {
                  e.preventDefault();
                  go("/research/");
                }}
              >
                Research
              </a>
            </p>
          </div>
        )}
        {index && flat.length === 0 && (
          <p className="kp-empty" role="status">
            Nothing matches “{query}”. Try a project name, a tool, or a number.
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
                <b>
                  <Marked text={item.title} query={query} />
                </b>
                {item.subtitle && (
                  <span className="sub">
                    <Marked text={item.subtitle} query={query} />
                  </span>
                )}
                {item.hint && <span className="hint">{item.hint}</span>}
                <span className="ret" aria-hidden="true">
                  ↵
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="kp-f">
        <span className="kp-keys" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
        </span>
        <span className="kp-status" role="status">
          {notice ?? idle}
          {manual && (
            <input
              className="kp-manual"
              readOnly
              value={manual}
              aria-label="Email address"
              onFocus={(e) => e.currentTarget.select()}
              size={manual.length}
            />
          )}
        </span>
      </div>
    </dialog>
  );
}
