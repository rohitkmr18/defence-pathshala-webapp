import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Courses from "./Courses";
import type { Metadata } from "next";
import CoursesGuide from "@/components/learn/CoursesGuide";
import { learnPilotOn } from "@/lib/learn/catalogue";
import { HUB_TITLE, hubDescription, hubSchema } from "@/lib/learn/course-facts";
import { learnMode } from "@/lib/learn/mode";
import { pageMetadata } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

/** Like the course pages: open to search once Learn is live, hidden from it on staging previews. */
export function generateMetadata(): Metadata {
  const title = HUB_TITLE;
  const description = hubDescription();
  if (learnMode() !== "live") return { title, description, robots: { index: false, follow: false } };
  return {
    ...pageMetadata({ title, description, path: "/learn/courses", image: "/learn/learn-hero.jpg", imageWidth: 1536, imageHeight: 1024 }),
    robots: { index: true, follow: true },
  };
}
export const dynamic = "force-dynamic";
export default async function Page() {
  if (!learnPilotOn()) notFound();
  // No session cookie means a signed-out visitor, so the shop front can be in the first HTML:
  // faster for them, and readable by search engines and AI crawlers that run no scripts.
  // A learner with a session still waits for their own list, so the shop never flashes past.
  const guest = !(await cookies()).getAll().some((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(hubSchema()) }} />
      <Courses guest={guest}><CoursesGuide /></Courses>
    </>
  );
}
