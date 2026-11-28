"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  assignSlots,
  parseTimeline,
  TIMELINE_URL,
  toCity,
  type CityMonth,
  type Timeline,
} from "@/lib/timeline";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: Timeline };

type Value = {
  state: LoadState;
  retry: () => void;
  /** label → colour slot, in legend order. Empty until the data arrives. */
  slots: Map<string, number>;
  city: CityMonth[] | null;
  /** Commits per label over the whole history. */
  totals: Map<string, number>;
};

const Context = createContext<Value | null>(null);

/** Fetches the commit data once and shares it between the hero and the timeline. */
export function TimelineProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(TIMELINE_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((raw) => {
        const data = parseTimeline(raw);
        setState(data ? { status: "ready", data } : { status: "error" });
      })
      .catch((error) => {
        if (error?.name !== "AbortError") setState({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const months = state.status === "ready" ? state.data.months : null;
  const derived = useMemo(() => {
    if (!months) return { slots: new Map<string, number>(), city: null, totals: new Map<string, number>() };
    const slots = assignSlots(months);
    const totals = new Map<string, number>();
    for (const month of months) {
      for (const group of month.groups) {
        totals.set(group.label, (totals.get(group.label) ?? 0) + group.commits);
      }
    }
    return { slots, city: toCity(months, slots), totals };
  }, [months]);

  const value = useMemo(
    () => ({ state, retry, ...derived }),
    [state, retry, derived]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useTimeline() {
  const value = useContext(Context);
  if (!value) throw new Error("useTimeline needs a TimelineProvider");
  return value;
}
