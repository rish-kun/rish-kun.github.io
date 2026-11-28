"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchGroup, SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { IndexStatus } from "./PaletteProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SearchItem[] | null;
  status: IndexStatus;
  retry: () => Promise<SearchItem[]>;
  initialQuery: string;
}

const GROUP_ICON: Record<SearchGroup, IconName> = {
  Pages: "file",
  Projects: "db",
  Research: "flask",
  Numbers: "hash",
  Experience: "briefcase",
  Actions: "term",
};

function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((run, i) => (run.hit ? <mark key={i}>{run.text}</mark> : run.text))}
    </>
  );
}

/** What Enter does with an item, in words, for the preview pane. */
function verb(item: SearchItem): string {
  if (item.action === "copy-email") return "Copies the address";
  if (item.action) return "Changes the theme";
  if (!item.href) return "";
  if (/^https?:\/\//.test(item.href) || /\.pdf$/.test(item.href)) return "Opens in a new tab";
  if (item.href.startsWith("mailto:")) return "Opens your mail app";
  return item.href.includes("#") ? "Goes to that section" : "Opens the page";
}

/**
 * The ⌘K dialog. A native <dialog> gives the focus trap, Esc and the top
 * layer; the list follows the ARIA combobox pattern, so focus stays in the
 * field while the arrows move the selection. On wide screens a pane on the
 * right shows the selected result as a small page: what it is, where it
 * leads and, for a number, its source.
 */
export default function CommandPalette({ open, onClose, index, status, retry, initialQuery }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  /** Set when the clipboard is unavailable: the address is shown for copying by hand. */
  const [fallback, setFallback] = useState<string | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setQuery(initialQuery);
      setSelected(0);
      setNotice(null);
      setFallback(null);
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
      const failed = () => {
        setNotice("Couldn’t copy. Select the address below.");
        setFallback(email);
      };
      if (!navigator.clipboard) return failed();
      void navigator.clipboard
        .writeText(email)
        .then(() => {
          setNotice("Copied to the clipboard");
          window.setTimeout(onClose, 1100);
        })
        .catch(failed);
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
    // Home, End and the other caret keys stay with the field.
  };

  const state =
    status === "error" ? "error" : !index ? "loading" : flat.length === 0 ? "empty" : "results";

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
        <Icon name="search" size={17} />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search pages, projects, research, numbers…"
          aria-label="Search pages, projects, research and numbers"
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
        <button type="button" className="kp-x" onClick={onClose} aria-label="Close search">
          <kbd aria-hidden="true">esc</kbd>
          <Icon name="close" size={16} />
        </button>
      </div>

      <div className="kp-body" data-state={state}>
        <div className="kp-list" id="kp-list" role="listbox" aria-label="Results" ref={list}>
          {state === "loading" && (
            <p className="kp-empty" role="status">
              Loading the index…
            </p>
          )}
          {state === "error" && (
            <div className="kp-empty" role="alert">
              <p>The search index didn’t load. The pages are all still here:</p>
              <p className="kp-esc">
                <button type="button" className="btn" onClick={() => void retry()}>
                  Try again
                </button>
                <Link className="lnk" href="/projects/" onClick={onClose}>
                  Projects
                </Link>
                <Link className="lnk" href="/research/" onClick={onClose}>
                  Research
                </Link>
                <Link className="lnk" href="/about/" onClick={onClose}>
                  About me
                </Link>
              </p>
            </div>
          )}
          {state === "empty" && (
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
                  <Icon name={GROUP_ICON[item.group]} size={15} />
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

        {active && (
          <aside className="kp-pre" aria-hidden="true">
            <p className="kp-pre-g">
              <Icon name={GROUP_ICON[active.group]} size={14} />
              {active.group === "Numbers" ? "Number" : active.group.replace(/s$/, "")}
            </p>
            <p className="kp-pre-t">{active.title}</p>
            {active.subtitle && <p className="kp-pre-s">{active.subtitle}</p>}
            <dl>
              {active.hint && (
                <div>
                  <dt>{active.group === "Numbers" ? "Page" : active.group === "Experience" ? "When" : "Note"}</dt>
                  <dd>{active.hint}</dd>
                </div>
              )}
              {active.group === "Numbers" && active.keywords && (
                <div>
                  <dt>Source</dt>
                  <dd>{active.keywords}</dd>
                </div>
              )}
              {active.href?.startsWith("/") && (
                <div>
                  <dt>Path</dt>
                  <dd className="mono">{active.href}</dd>
                </div>
              )}
              <div>
                <dt>Enter</dt>
                <dd>{verb(active)}</dd>
              </div>
            </dl>
          </aside>
        )}
      </div>

      {fallback && (
        <p className="kp-copy">
          <input
            readOnly
            value={fallback}
            aria-label="Email address"
            onFocus={(e) => e.currentTarget.select()}
            size={fallback.length}
          />
        </p>
      )}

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
          {notice ?? (index ? `${index.length} entries, indexed at build` : "")}
        </span>
      </div>
    </dialog>
  );
}
