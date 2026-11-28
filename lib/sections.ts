/**
 * The sections of the page on screen, and which one is being read. Browser
 * only. One scroll listener serves the contents sidebar, the drawer and
 * the running head through useSyncExternalStore.
 */
export interface LiveSection {
  id: string;
  title: string;
}

export interface SectionState {
  sections: LiveSection[];
  /** Id of the section under the running head, or null above the first one. */
  active: string | null;
}

const EMPTY: SectionState = { sections: [], active: null };
/** Headings that are numbered sections. Keep in step with the counter in app/globals.css. */
export const SECTION_SELECTOR = ".page-body :is(.sec-h, .prose) h2[id]";

let state: SectionState = EMPTY;
let headings: HTMLElement[] = [];
let frame = 0;
const listeners = new Set<() => void>();

function titleOf(h: HTMLElement): string {
  const copy = h.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".anc, .sr-only").forEach((n) => n.remove());
  return (copy.textContent ?? "").trim();
}

function set(next: SectionState) {
  const same =
    next.active === state.active &&
    next.sections.length === state.sections.length &&
    next.sections.every((s, i) => s.id === state.sections[i].id && s.title === state.sections[i].title);
  if (same) return;
  state = next;
  listeners.forEach((l) => l());
}

function measure() {
  frame = 0;
  if (!headings.length) return set({ sections: state.sections, active: null });
  const line = 112;
  let active: string | null = null;
  for (const h of headings) {
    if (h.getBoundingClientRect().top - line <= 0) active = h.id;
  }
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atEnd && window.scrollY > 0) active = headings[headings.length - 1].id;
  set({ sections: state.sections, active });
}

const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(measure);
};

/** Read the headings again. Call after a navigation. */
export function rescan() {
  headings = Array.from(document.querySelectorAll<HTMLElement>(SECTION_SELECTOR));
  state = { sections: headings.map((h) => ({ id: h.id, title: titleOf(h) })), active: state.active };
  listeners.forEach((l) => l());
  measure();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    rescan();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

export const getSnapshot = () => state;
export const getServerSnapshot = () => EMPTY;
