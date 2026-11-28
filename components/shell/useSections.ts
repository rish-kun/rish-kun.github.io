"use client";

import { useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/sections";

/** The sections of the page on screen and the one being read. */
export function useSections() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
