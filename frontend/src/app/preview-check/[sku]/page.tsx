import { notFound } from "next/navigation";
import CourseLanding from "@/components/learn/CourseLanding";
import { courseBySku } from "@/lib/learn/catalogue";

export const metadata = { title: "Course page check", robots: { index: false, follow: false } };

/** Test build only. The real course page component, because previews hide /learn/courses. */
export default async function Page({ params }: { params: Promise<{ sku: string }> }) {
  const course = courseBySku((await params).sku);
  if (!course) notFound();
  return <main className="dp-learn mx-auto max-w-6xl p-4 text-slate-900 sm:p-6"><CourseLanding course={course} signedOut /></main>;
}
