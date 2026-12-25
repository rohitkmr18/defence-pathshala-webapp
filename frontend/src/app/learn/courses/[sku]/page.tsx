import { learnMode } from "@/lib/learn/mode";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CourseLanding from "@/components/learn/CourseLanding";
import { courseBySku, learnPilotOn } from "@/lib/learn/catalogue";
import { courseDescription, courseSchema, courseTitle } from "@/lib/learn/course-facts";
import { signedOut } from "@/lib/learn/guest";
import { pageMetadata } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ sku: string }> }): Promise<Metadata> {
  const c = courseBySku((await params).sku);
  const title = c ? courseTitle(c) : "Course";
  const description = c && courseDescription(c);
  // Course pages are indexed only once Learn is live; staging previews stay out of search.
  const live = learnMode() === "live";
  if (!c || !description || !live) return { title, description, robots: { index: false, follow: false } };
  return {
    ...pageMetadata({ title, description, path: `/learn/courses/${c.sku}`, image: "/learn/learn-hero.jpg", imageWidth: 1536, imageHeight: 1024 }),
    robots: { index: true, follow: true },
  };
}

export default async function Page({ params }: { params: Promise<{ sku: string }> }) {
  const course = courseBySku((await params).sku);
  if (!learnPilotOn() || !course) notFound();
  return (
    <main className="dp-learn mx-auto max-w-6xl p-4 text-slate-900 sm:p-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(courseSchema(course)) }} />
      <CourseLanding course={course} signedOut={await signedOut()} />
    </main>
  );
}
