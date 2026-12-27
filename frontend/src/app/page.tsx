import type { Metadata } from "next";
import { Suspense } from "react";
import HomeCurrentAffairs, { CurrentAffairsEntries } from "@/components/home/HomeCurrentAffairs";
import { capfP2Stats, CAPF_P2_YEARS } from "@/lib/capf-paper2-pyqs";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { homeCoinPack } from "@/lib/wallet/home-pack";
import { rupeeLabel } from "@/lib/wallet/rupee-hint";
import { getHomeInsights } from "@/lib/home-insights";
import { pageMetadata } from "@/lib/seo-metadata";
import { homeCourses } from "@/lib/learn/home";
import FirstQuestion from "@/components/home/FirstQuestion";
import { homeFaqs } from "@/components/home/homeFaqs";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";
import LandingNav from "@/components/home/landing/LandingNav";
import CoursesShowcase from "@/components/home/landing/CoursesShowcase";
import LoopSection from "@/components/home/landing/LoopSection";
import NextStepDock from "@/components/home/landing/NextStepDock";
import MockSection from "@/components/home/landing/MockSection";
import PriceSection from "@/components/home/landing/PriceSection";
import ProblemPicker from "@/components/home/landing/ProblemPicker";
import PyqIntelSection from "@/components/home/landing/PyqIntelSection";
import TrustSection from "@/components/home/landing/TrustSection";
import FactsSection from "@/components/home/landing/FactsSection";
import FinalCta from "@/components/home/landing/FinalCta";
import SiteFooter from "@/components/home/landing/SiteFooter";

const TITLE = "Defence Pathshala: CDS, NDA, CAPF, AFCAT Mock Tests & PYQs";
const base = pageMetadata({
  title: TITLE,
  description: "Free CDS, NDA and CAPF AC previous year question papers, sorted by topic. Mock tests for CDS, NDA, CAPF and AFCAT, the first one free. Daily current affairs.",
  path: "/",
  image: "/og/home.jpg",
  imageAlt: "Defence Pathshala: previous year questions, mock tests and current affairs for CDS, NDA, CAPF AC and AFCAT",
});
/** The brand and all four exams together. "CDS PYQ" and the like belong to each exam's own page. */
export const metadata: Metadata = { ...base, title: { absolute: TITLE } };

export default async function HomePage() {
  const [insights, pack] = await Promise.all([getHomeInsights(), homeCoinPack()]);
  const paper2 = capfP2Stats();
  const total = insights.proof?.totalPyqs ?? null;
  const courses = homeCourses();
  const coursesHref = courses && `${courses.base}/learn/courses`;
  const facts = { total, pack: pack && rupeeLabel(pack.amountPaise), years: Object.fromEntries(insights.heatmaps.map((h) => [h.exam, [h.years[0], h.years[h.years.length - 1]] as [number, number]])) };
  const faqs = homeFaqs(courses, facts);
  return (
    <main className="min-h-screen bg-field text-ink [--focus-ring:currentColor]" style={{ overflowX: "clip" }}>
      <LandingNav coursesHref={coursesHref} />
      <NextStepDock courses={courses && { base: courses.base, combo: courses.combo.price, separate: courses.combo.separate }} />
      <FirstQuestion total={total} shift={insights.shift} lessonHref={courses && `${courses.base}/learn/courses/physics#free-lesson`} />
      {insights.heatmaps[0] && <LoopSection data={insights.heatmaps[0]} />}
      <PyqIntelSection heatmaps={insights.heatmaps} courses={!!courses} />
      {courses && <CoursesShowcase {...courses} />}
      <ProblemPicker total={total} courses={courses && { base: courses.base, price: courses.price }}
        books={{ count: LIBRARY_BOOKS.length, covers: LIBRARY_BOOKS.slice(1, 4).map((b) => libraryPageSrc(b.slug, 1)) }}
        paper2={{ total: paper2.total, firstYear: paper2.firstYear, topics: CAPF_P2_YEARS[0].q1.items.slice(0, 3).map((i) => i.en) }} />
      <MockSection />
      <PriceSection total={total} pack={pack} courses={courses} />
      <Suspense fallback={<CurrentAffairsEntries />}><HomeCurrentAffairs /></Suspense>
      <TrustSection faqs={faqs}><FactsSection facts={facts} courses={courses && { base: courses.base, price: courses.price, combo: courses.combo.price }} /></TrustSection>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }).replace(/</g, "\\u003c") }} />
      <FinalCta />

      {/* Crawlable public hubs: exam, subject, mock and current-affairs links */}
      <PublicExploreLinks compact className="border-t border-white/15 bg-ink text-slate-300" />

      <SiteFooter courses={courses} />
    </main>
  );
}
