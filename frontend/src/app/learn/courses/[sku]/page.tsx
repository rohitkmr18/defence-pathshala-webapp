import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CourseLanding from "@/components/learn/CourseLanding";
import { courseBySku, learnPilotOn } from "@/lib/learn/catalogue";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ sku: string }> }): Promise<Metadata> {
  const c = courseBySku((await params).sku);
  return {
    title: c ? `${c.title} course for NDA, CDS, CAPF and AFCAT` : "Course",
    description: c?.intro,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: { params: Promise<{ sku: string }> }) {
  const course = courseBySku((await params).sku);
  if (!learnPilotOn() || !course) notFound();
  return <main className="mx-auto max-w-6xl p-4 text-slate-900 sm:p-6"><CourseLanding course={course} /></main>;
}
