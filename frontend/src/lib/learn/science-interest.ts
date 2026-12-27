// What a guest has been practising, so the signed-out dashboard can offer the matching free lesson.
// Kept in this browser only: guests have no saved record to read it from.
import type { CourseSku } from "./catalogue";
import { courseForTopic } from "./pyq-nudge";

export type ScienceInterest = CourseSku | "science";
const KEY = "dp_science_interest";
const SCIENCE_SUBJECTS = ["Science & Technology", "Science"];
const VALUES: readonly string[] = ["physics", "chemistry", "biology", "science"] satisfies ScienceInterest[];

/** One course when the topics point at it, "science" for a mixed set, null when it isn't Physics, Chemistry or Biology. */
export function scienceInterest({ subjects, topics }: { subjects: string[]; topics: string[] }): ScienceInterest | null {
  const skus = new Set(topics.map((t) => courseForTopic(t)?.sku).filter((sku) => sku !== undefined));
  if (skus.size === 1) return [...skus][0];
  if (skus.size > 1) return "science";
  return topics.length === 0 && subjects.some((s) => SCIENCE_SUBJECTS.includes(s)) ? "science" : null;
}

export function rememberScienceInterest(filters: { subjects: string[]; topics: string[] }) {
  const interest = scienceInterest(filters);
  if (!interest) return;
  try { window.localStorage.setItem(KEY, interest); } catch { /* storage blocked: nothing to offer later */ }
}

export function readScienceInterest(): ScienceInterest | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value && VALUES.includes(value) ? (value as ScienceInterest) : null;
  } catch {
    return null;
  }
}
