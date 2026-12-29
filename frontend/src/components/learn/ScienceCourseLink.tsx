import Link from "@/components/common/AppLink";
import { ArrowRight } from "lucide-react";
import { COURSES, type CatalogueCourse } from "@/lib/learn/catalogue";
import { homeCourses } from "@/lib/learn/home";

/**
 * A plain, crawlable way from free science pages (PYQs, eBooks, exam guides) to the course that
 * teaches the same topics. One subject when the page is about one, otherwise all three.
 * Shows only while the courses are on sale.
 */
export default function ScienceCourseLink({ course, exam, className = "mb-10" }: { course?: CatalogueCourse; exam?: string; className?: string }) {
  const shop = homeCourses();
  if (!shop) return null;
  const list = course ? [course] : COURSES;
  const forExam = exam ? ` for ${exam}` : "";
  return (
    <aside aria-label="Related course" className={`rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6 ${className}`}>
      <p className="text-lg font-bold text-slate-900">{course ? `Learn the ${course.title} behind these questions` : `Physics, Chemistry and Biology${forExam}`}</p>
      <p className="dp-description mt-1 max-w-3xl text-sm leading-6 text-slate-700">
        {course ? `${course.stats.videos} short video lessons (${course.stats.minutes} minutes in total), revision sheets and ${course.stats.mcqs} MCQs for ${shop.price}.` : `Short video lessons, revision sheets and MCQs, ${shop.price} each.`} The first lesson is free, with no sign-in.
      </p>
      <ul className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        {list.map((c) => (
          <li key={c.sku}><Link prefetch={false} href={`${shop.base}/learn/courses/${c.sku}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-blue-700 underline underline-offset-4 hover:text-blue-900">{c.title} course{course ? forExam : ""}<ArrowRight aria-hidden className="size-4" /></Link></li>
        ))}
        {course && <li><Link prefetch={false} href={`${shop.base}/learn/courses/${course.sku}#free-lesson`} className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline underline-offset-4 hover:text-blue-900">Try lesson 1 free</Link></li>}
      </ul>
    </aside>
  );
}
