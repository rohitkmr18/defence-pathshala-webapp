"use client";

import { useSyncExternalStore } from "react";

/** Whether the opening question has been answered, so the close can count it. In memory only. */
let answered = false;
const listeners = new Set<() => void>();
export function markAnswered() { answered = true; listeners.forEach((l) => l()); }
export const useAnswered = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => answered, () => false);
