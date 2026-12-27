import { coursesOnSale } from "@/components/common/StudyReleaseLinks";
import { COMBO, COMBO_SEPARATE_PAISE, COURSES, COURSE_PRICE_PAISE, nextSubject, sheetCount, rupees, type CourseSku } from "./catalogue";
import { learnPagesOn } from "./mode";

/** The few course facts the landing page needs, so the full syllabus never ships to the browser. */
export type HomeCourses = {
  /** "" on the live site. Previews without the Learn pages link to the live ones. */
  base: string;
  price: string;
  accessDays: number;
  next: string | null;
  /** All three courses in one payment, and what they cost one by one. */
  combo: { price: string; separate: string };
  list: { sku: CourseSku; title: string; videos: number; minutes: number; readings: number; mcqs: string }[];
};

/** Shown while courses are on sale, and on every preview so the section can be reviewed before a merge. */
export function homeCourses(): HomeCourses | null {
  const preview = process.env.VERCEL_ENV === "preview";
  if (!coursesOnSale() && !preview) return null;
  return {
    base: learnPagesOn() ? "" : "https://www.defencepathshala.in",
    price: rupees(COURSE_PRICE_PAISE),
    accessDays: COURSES[0].accessDays,
    next: nextSubject()?.title ?? null,
    combo: { price: rupees(COMBO.pricePaise), separate: rupees(COMBO_SEPARATE_PAISE) },
    list: COURSES.map((c) => ({ sku: c.sku, title: c.title, videos: c.stats.videos, minutes: c.stats.minutes, readings: sheetCount(c), mcqs: c.stats.mcqs })),
  };
}
