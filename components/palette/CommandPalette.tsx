"use client";

import { IntentLink as Link } from "@/components/ui/IntentLink";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { highlight, searchIndex } from "@/lib/search/match";
import type { SearchItem } from "@/lib/search/types";
import { setTheme } from "@/lib/theme";
import { SearchIcon } from "@/components/ui/Icons";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { PageIcon } from "@/components/kit/PageIcon";
import { lookOfProject, lookOfResearch } from "@/lib/kit/looks";
import { ModK } from "./ModK";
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
      // A little after the tint has faded (--t-landed, 1400ms).
      window.setTimeout(() => el.classList.remove("landed"), 1500);
    } else if (++tries < 40) {
      window.setTimeout(look, 100);
    }
  };
  window.setTimeout(look, 60);
}

const PAGE_ICON: [RegExp, KitIconName][] = [
  [/^\/$/, "home"],
  [/#activity$/, "status"],
  [/^\/now\//, "now"],
  [/^\/projects\//, "projects"],
  [/^\/research\//, "research"],
  [/#experience$/, "briefcase"],
  [/#skills$/, "stack"],
  [/#education$/, "cap"],
  [/#contact$/, "mail"],
  [/^\/about\//, "about"],
];
const ACTION_ICON: [RegExp, KitIconName][] = [
  [/email/, "mail"],
  [/resume/, "resume"],
  [/github/, "github"],
  [/linkedin/, "linkedin"],
  [/light/, "sun"],
  [/dark/, "moon"],
  [/system/, "sys"],
];
const first = (table: [RegExp, KitIconName][], text: string) => table.find(([re]) => re.test(text))?.[1];

/**
 * A row's icon, worked out from what the row already says (its group, where
 * it goes), so the search index carries no look data. A project or a research
 * entry gets its own glyph on a tile in its hue; everything else a plain glyph.
 */
function RowIcon({ item }: { item: SearchItem }) {
  const href = item.href ?? "";
  const slug = href.split("/")[2] ?? "";
  if (slug && href.startsWith("/projects/")) return <PageIcon {...lookOfProject(slug)} size="md" />;
  if (slug && href.startsWith("/research/")) return <PageIcon {...lookOfResearch(slug)} size="md" />;
  const name: KitIconName =
    item.group === "Numbers"
      ? "hash"
      : item.group === "Experience"
        ? "briefcase"
        : item.group === "Actions"
          ? (first(ACTION_ICON, item.id) ?? "arrow")
          : (first(PAGE_ICON, href) ?? "file");
  return <Icon name={name} size={15} />;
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
  const hl = useRef<HTMLDivElement>(null);
  // True when the list itself has just changed (opened, typed): the highlight is then placed, not slid.
  const placed = useRef(true);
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
      placed.current = true;
      el.showModal();
      input.current?.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open, initialQuery]);

  // Escape closes in one press wherever focus is while the dialog is open (the field, the list, or
  // nowhere after a blur), not only from the field's own handler below.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [open, onClose]);

  // A phone keyboard can shrink only the visual viewport, which 100dvh does not follow. While the
  // dialog is open its height and top come from visualViewport instead (app/globals.css reads them).
  useEffect(() => {
    const el = dialog.current;
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!open || !el || !vv) return;
    const fit = () => {
      el.style.setProperty("--kp-vh", `${Math.round(vv.height)}px`);
      el.style.setProperty("--kp-vt", `${Math.round(vv.offsetTop)}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      el.style.removeProperty("--kp-vh");
      el.style.removeProperty("--kp-vt");
    };
  }, [open]);

  const groups = useMemo(() => (index ? searchIndex(index, query) : []), [index, query]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const active = flat[Math.min(selected, flat.length - 1)];

  // The highlight is one element that moves to the selected row, so the arrow keys read as travel, not as a jump.
  // Declared after the effect that opens the dialog: a closed dialog has no layout to measure.
  useEffect(() => {
    const bar = hl.current;
    if (!bar) return;
    const row = active ? list.current?.querySelector<HTMLElement>(`[data-id="${active.id}"]`) : null;
    if (!row) {
      bar.style.opacity = "0";
      return;
    }
    if (placed.current) bar.dataset.instant = "";
    else delete bar.dataset.instant;
    placed.current = false;
    bar.style.opacity = "1";
    bar.style.setProperty("--hl-y", `${row.offsetTop}px`);
    bar.style.setProperty("--hl-h", `${row.offsetHeight}px`);
    row.scrollIntoView({ block: "nearest" });
  }, [active, groups, open]);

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
    // Let IME users finish composing: Enter/arrows then belong to the candidate window (229 = Safari's confirm).
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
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
    // Escape is handled for the whole dialog above: a search field's own Escape would clear the
    // text in some browsers and close only on a second press, and the key shown says "esc" closes.
  };

  const count = flat.length;
  // Only a search that found something has a count to report. At rest the footer shows the keys and
  // nothing else, and with no match the list's own line already says so.
  const summary =
    status === "ready" && index && query.trim() && count > 0 ? `${count} ${count === 1 ? "result" : "results"}` : "";

  return (
    <dialog
      ref={dialog}
      className="kp"
      aria-label="Search"
      onClose={onClose}
      onCancel={(e) => {
        // The browser's own Esc: close through the same state as every other way out.
        e.preventDefault();
        onClose();
      }}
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
            placed.current = true;
          }}
          onKeyDown={onKeyDown}
          placeholder="Search pages, numbers…"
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
            Loading search…
          </p>
        )}
        {status === "error" && (
          <div className="kp-empty" role="alert">
            <p>Search failed to load.</p>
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
          <div className="kp-hl" ref={hl} aria-hidden="true" />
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
                  <RowIcon item={item} />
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
          {/* The shortcut is taught here, where the reader has just used search, not on every page. */}
          <span className="kp-k-any">
            <ModK /> from any page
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
