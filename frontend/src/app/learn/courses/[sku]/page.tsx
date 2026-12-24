import { learnMode } from "@/lib/learn/mode";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CourseLanding from "@/components/learn/CourseLanding";
import { courseBySku, learnPilotOn } from "@/lib/learn/catalogue";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ sku: string }> }): Promise<Metadata> {
  const sku = (await params).sku;
  const c = courseBySku(sku);
  // Course pages are indexed only once Learn is live; staging previews stay out of search.
  const live = learnMode() === "live" && !!c;
  const title = c ? `${c.title} course for NDA, CDS, CAPF and AFCAT` : "Course";
  return {
    title,
    description: c?.intro,
    robots: live ? { index: true, follow: true } : { index: false, follow: false },
    ...(live && {
      alternates: { canonical: `/learn/courses/${sku}` },
      openGraph: { title, description: c?.intro, url: `/learn/courses/${sku}`, images: [{ url: "/learn/learn-hero.jpg", width: 1536, height: 1024 }] },
    }),
  };
}

export default async function Page({ params }: { params: Promise<{ sku: string }> }) {
  const course = courseBySku((await params).sku);
  if (!learnPilotOn() || !course) notFound();
  return <main className="dp-learn mx-auto max-w-6xl p-4 text-slate-900 sm:p-6"><CourseLanding course={course} /></main>;
}
