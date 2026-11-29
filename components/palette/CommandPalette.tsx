"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { SearchIcon } from "@/components/ui/Icons";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { hueClass, lookOfProject, lookOfResearch, type Hue } from "@/lib/kit/looks";
import type { IndexStatus } from "./PaletteProvider";

interface Props {
  open: boolean;
  onClose: () => void;
  index: SearchItem[] | null;
  status: IndexStatus;
  onRetry: () => void;
  initialQuery: string;
}

/** What the footer says after an action. `copy` is text the reader can select when the clipboard refused it. */
interface Notice {
  text: string;
  copy?: string;
}

/**
 * Client-side navigation does not update :target, so the palette marks the
 * element itself once it is on the page. The mark is a short fade (a steady
 * tint when motion is reduced) and removes itself.
 */
function markTarget(href: string) {
  const [path, hash] = href.split("#");
  if (!hash) return;
  let tries = 0;
  const look = () => {
    const el = window.location.pathname === path ? document.getElementById(hash) : null;
    if (el) {
      el.classList.add("landed");
      window.setTimeout(() => el.classList.remove("landed"), 2600);
    } else if (++tries < 40) {
      window.setTimeout(look, 100);
    }
  };
  window.setTimeout(look, 60);
}

const PAGE_ICON: Record<string, KitIconName> = {
  "/": "home",
  "/now/": "now",
  "/now/#activity": "now",
  "/projects/": "projects",
  "/research/": "research",
  "/about/": "about",
  "/about/#experience": "briefcase",
  "/about/#skills": "stack",
  "/about/#education": "cap",
  "/about/#contact": "mail",
};
const ACTION_ICON: Record<string, KitIconName> = {
  "copy-email": "link",
  "theme-light": "sun",
  "theme-dark": "moon",
  "theme-system": "sys",
};

/**
 * The glyph in front of a result. A project or a research entry (and any
 * number or section on its page) carries its own glyph and hue, the same
 * ones as its card and its sidebar row; nothing is stored in the index.
 */
function iconOf(item: SearchItem): { name: KitIconName; hue?: Hue } {
  const href = item.href ?? "";
  const work = /^\/(projects|research)\/([^/#]+)\//.exec(href);
  if (work) {
    const look = work[1] === "projects" ? lookOfProject(work[2]) : lookOfResearch(work[2]);
    return { name: item.group === "Numbers" ? "hash" : look.icon, hue: look.hue };
  }
  if (item.action) return { name: ACTION_ICON[item.action] ?? "term" };
  if (item.group === "Numbers") return { name: "hash" };
  if (item.group === "Experience") return { name: "briefcase" };
  if (href.startsWith("mailto:")) return { name: "mail" };
  if (href.endsWith(".pdf")) return { name: "resume" };
  if (href.includes("github.com")) return { name: "github" };
  if (href.includes("linkedin.com")) return { name: "linkedin" };
  return { name: PAGE_ICON[href] ?? "file" };
}

function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((run, i) => (run.hit ? <mark key={i}>{run.text}</mark> : run.text))}
    </>
  );
}

function ItemIcon({ item }: { item: SearchItem }) {
  const { name, hue } = iconOf(item);
  return <Icon name={name} size={15} className={hue ? `kp-ic kp-ic-hue ${hueClass(hue)}` : "kp-ic"} />;
}

/**
 * The search dialog. A native <dialog> gives the focus trap, Esc and the top
 * layer; the list follows the ARIA combobox pattern, so focus stays in the
 * input while the arrows move the selection.
 */
export function CommandPalette({ open, onClose, index, status, onRetry, initialQuery }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState<Notice | null>(null);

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
      const failed = () => setNotice({ text: "Couldn’t copy. Select the address:", copy: email });
      if (!navigator.clipboard) return failed();
      void navigator.clipboard
        .writeText(email)
        .then(() => {
          setNotice({ text: "Email address copied" });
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
    else {
      router.push(href);
      if (item.group === "Numbers") markTarget(href);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Only the keys that move the selection are taken; Home, End and the rest keep working on the text.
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

  const count = flat.length;
  const summary =
    status === "ready" && index
      ? query.trim()
        ? `${count} ${count === 1 ? "result" : "results"}`
        : `${index.length} entries, indexed at build`
      : "";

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
            setNotice(null);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects, research, numbers…"
          aria-label="Search projects, research and numbers"
          role="combobox"
          aria-expanded={count > 0}
          aria-controls="kp-list"
          aria-autocomplete="list"
          aria-activedescendant={active ? `kp-${active.id}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="button" className="kp-x" onClick={onClose} aria-label="Close search">
          <span className="kp-x-key" aria-hidden="true">
            esc
          </span>
          <span className="kp-x-word" aria-hidden="true">
            Close
          </span>
        </button>
      </div>

      <div className="kp-body">
        {status !== "ready" && status !== "error" && (
          <p className="kp-empty" role="status">
            Loading the search index…
          </p>
        )}
        {status === "error" && (
          <div className="kp-empty" role="alert">
            <p>The search index didn’t load.</p>
            <p className="kp-recover">
              <button type="button" className="btn" onClick={onRetry}>
                Try again
              </button>
              <Link className="lnk" href="/projects/" onClick={onClose}>
                Projects
              </Link>
              <Link className="lnk" href="/research/" onClick={onClose}>
                Research
              </Link>
            </p>
          </div>
        )}
        {status === "ready" && count === 0 && (
          <p className="kp-empty" role="status">
            Nothing matches “{query}”.
          </p>
        )}
        <div className="kp-list" id="kp-list" role="listbox" aria-label="Results" ref={list} hidden={count === 0}>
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
                  <ItemIcon item={item} />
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
          {notice ? (
            <>
              {notice.text}
              {notice.copy && <span className="kp-copy">{notice.copy}</span>}
            </>
          ) : (
            summary
          )}
        </span>
      </div>
    </dialog>
  );
}
