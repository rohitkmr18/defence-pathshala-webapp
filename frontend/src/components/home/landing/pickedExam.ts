"use client";

import { useSyncExternalStore } from "react";

/** The exam picked in the question table. The sections after it and the bottom button follow it. In memory only. */
let picked: string | null = null;
const listeners = new Set<() => void>();
export function pickExam(slug: string) { picked = slug; listeners.forEach((l) => l()); }
export const usePickedExam = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => picked, () => null);
