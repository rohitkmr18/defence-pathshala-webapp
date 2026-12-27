// Which free lesson to suggest after a PYQ set. Pure, so it can be unit-tested.
import type { CourseSku } from "./catalogue";

/** PYQ topics (questions.topic) that have a DP Learn course. */
const COURSE_BY_TOPIC: Record<string, { sku: CourseSku; title: string }> = {
  "Physics": { sku: "physics", title: "Physics" },
  "Chemistry": { sku: "chemistry", title: "Chemistry" },
  "Biology/Life Sciences": { sku: "biology", title: "Biology" },
};

/** The course that teaches a PYQ topic, if there is one. */
export const courseForTopic = (topic: string) => (Object.hasOwn(COURSE_BY_TOPIC, topic) ? COURSE_BY_TOPIC[topic] : undefined);

/** Fewer misses than this is not a pattern worth interrupting a result page for. */
export const MIN_WRONG = 2;

export type CourseNudgePick = { sku: CourseSku; title: string; wrong: number; answered: number };

/** The course subject with the most wrong answers in this set, or null. Skipped questions don't count. */
export function pickCourseNudge(answered: { topic: string; correct: boolean }[]): CourseNudgePick | null {
  const bySku = new Map<CourseSku, CourseNudgePick>();
  for (const { topic, correct } of answered) {
    const course = courseForTopic(topic);
    if (!course) continue;
    const row = bySku.get(course.sku) ?? { ...course, wrong: 0, answered: 0 };
    row.answered++;
    if (!correct) row.wrong++;
    bySku.set(course.sku, row);
  }
  return [...bySku.values()]
    .filter((row) => row.wrong >= MIN_WRONG)
    .sort((a, b) => b.wrong - a.wrong || b.wrong / b.answered - a.wrong / a.answered)[0] ?? null;
}
