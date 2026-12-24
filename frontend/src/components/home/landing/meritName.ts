"use client";

import { useSyncExternalStore } from "react";

/**
 * The name a visitor writes on the merit board. It lives in memory on this page only: it is never
 * stored, sent or tracked, and a reload clears it.
 */
let name = "";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export function setMeritName(value: string) {
  name = value.slice(0, 24);
  listeners.forEach((fn) => fn());
}
export const useMeritName = () => useSyncExternalStore(subscribe, () => name, () => "");
