/**
 * The receipt shown in the status bar: which number is being pointed at and
 * where it comes from. A tiny store, so <Fact> (anywhere on a page) and
 * <StatusBar> (in the shell) can talk without a provider. Browser only.
 *
 * `peek` is a passing look (hover or keyboard focus) and ends when the
 * pointer or focus leaves. `pin` is a click or tap and stays until it is
 * dismissed, which is what makes receipts work on touch screens.
 */
export interface Receipt {
  value: string;
  source: string;
}

let peeked: Receipt | null = null;
let pinned: Receipt | null = null;
let current: (Receipt & { pinned: boolean }) | null = null;
const listeners = new Set<() => void>();

function emit() {
  const next = peeked ?? pinned;
  const isPinned = !peeked && !!pinned;
  if (!next) current = null;
  else if (!current || current.value !== next.value || current.source !== next.source || current.pinned !== isPinned)
    current = { ...next, pinned: isPinned };
  listeners.forEach((fn) => fn());
}

const same = (a: Receipt | null, b: Receipt) => !!a && a.value === b.value && a.source === b.source;

export const receipt = {
  peek(r: Receipt) {
    peeked = r;
    emit();
  },
  unpeek() {
    peeked = null;
    emit();
  },
  /** Pins `r`, or unpins it when it is already the pinned one. */
  toggle(r: Receipt) {
    pinned = same(pinned, r) ? null : r;
    peeked = null;
    emit();
  },
  clear() {
    if (!peeked && !pinned) return;
    peeked = null;
    pinned = null;
    emit();
  },
  isPinned: (r: Receipt) => same(pinned, r),
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  get: () => current,
  getServer: () => null,
};
