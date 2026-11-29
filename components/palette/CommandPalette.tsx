"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import { lookOfHref } from "@/components/ui/Mention";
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

const PAGE_GLYPH: [RegExp, KitIconName][] = [
  [/^\/$/, "home"],
  [/^\/now\//, "now"],
  [/^\/projects\//, "projects"],
  [/^\/research\//, "research"],
  [/#experience$|#exp-/, "briefcase"],
  [/#skills$/, "stack"],
  [/#education$/, "cap"],
  [/#contact$/, "mail"],
  [/^\/about\//, "about"],
];
const ACTION_GLYPH: Record<string, KitIconName> = {
  "act-copy-email": "link",
  "act-email": "mail",
  "act-resume": "resume",
  "act-github": "github",
  "act-linkedin": "linkedin",
  "act-theme-light": "sun",
  "act-theme-dark": "moon",
  "act-theme-system": "sys",
};

/**
 * The mark before a result. A project or a research entry (and any number
 * that lands on one) shows that page's own tile; everything else a plain
 * glyph for what it is.
 */
function ItemIcon({ item }: { item: SearchItem }) {
  const look = item.href ? lookOfHref(item.href.split("#")[0]) : undefined;
  if (look) return <PageIcon icon={look.icon} hue={look.hue} size="sm" />;
  const glyph: KitIconName =
    ACTION_GLYPH[item.id] ??
    (item.group === "Numbers" ? "hash" : undefined) ??
    PAGE_GLYPH.find(([re]) => item.href && re.test(item.href))?.[1] ??
    "file";
  return (
    <span className="kp-ic" aria-hidden="true">
      <Icon name={glyph} size={15} />
    </span>
  );
}

function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((run, i) => (run.hit ? <mark key={i}>{run.text}</mark> : run.text))}
    </>
  );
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
  // The long hint doesn't fit a phone's field, and a focused field can't ellipsize it; a phone gets the short one.
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setNarrow(window.matchMedia("(max-width: 520px)").matches);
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
  // Says how many results a query has; with no query there is nothing worth saying.
  const summary = status === "ready" && index && query.trim() ? `${count} ${count === 1 ? "result" : "results"}` : "";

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
            setNotice(null);
          }}
          onKeyDown={onKeyDown}
          placeholder={narrow ? "Search everything" : "Search projects, research, numbers…"}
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
