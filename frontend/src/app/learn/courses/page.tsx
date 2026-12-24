import { notFound } from "next/navigation";
import Courses from "./Courses";
import type { Metadata } from "next";
import { COURSES, COURSE_PRICE_PAISE, learnPilotOn, rupees } from "@/lib/learn/catalogue";
import { learnMode } from "@/lib/learn/mode";

/** Like the course pages: open to search once Learn is live, hidden from it on staging previews. */
export function generateMetadata(): Metadata {
  const live = learnMode() === "live";
  const title = "Physics, Chemistry and Biology courses for NDA, CDS, CAPF and AFCAT";
  const description = `Short animated video lessons, revision sheets and exam-style MCQs for defence exams. ${COURSES.length} science courses at ${rupees(COURSE_PRICE_PAISE)} each, with the first lesson free.`;
  return {
    title,
    description,
    robots: live ? { index: true, follow: true } : { index: false, follow: false },
    ...(live && {
      alternates: { canonical: "/learn/courses" },
      openGraph: { title, description, url: "/learn/courses", images: [{ url: "/learn/learn-hero.jpg", width: 1536, height: 1024 }] },
    }),
  };
}
export const dynamic = "force-dynamic";
export default function Page() {
  if (!learnPilotOn()) notFound();
  return <Courses />;
}
