import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import HomeCurrentAffairs, { CurrentAffairsEntries } from "@/components/home/HomeCurrentAffairs";
import { capfP2Stats, CAPF_P2_YEARS } from "@/lib/capf-paper2-pyqs";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { homeCoinPack } from "@/lib/wallet/home-pack";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { getHomeInsights } from "@/lib/home-insights";
import { homeCourses } from "@/lib/learn/home";
import { FOUNDER } from "@/lib/brand";
import FirstQuestion from "@/components/home/FirstQuestion";
import { homeFaqs } from "@/components/home/homeFaqs";
import DPLogo from "@/components/common/DPLogo";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";
import SocialLinks from "@/components/public/SocialLinks";
import LandingNav from "@/components/home/landing/LandingNav";
import CoursesShowcase from "@/components/home/landing/CoursesShowcase";
import LoopSection from "@/components/home/landing/LoopSection";
import NextStepDock from "@/components/home/landing/NextStepDock";
import MockSection from "@/components/home/landing/MockSection";
import PriceSection from "@/components/home/landing/PriceSection";
import ProblemPicker from "@/components/home/landing/ProblemPicker";
import PyqIntelSection from "@/components/home/landing/PyqIntelSection";
import TrustSection from "@/components/home/landing/TrustSection";
import FinalCta from "@/components/home/landing/FinalCta";
import { WRAP } from "@/components/home/landing/ui";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const capsule = latestMonthlyCapsule();
  const [insights, pack] = await Promise.all([getHomeInsights(), homeCoinPack()]);
  const paper2 = capfP2Stats();
  const total = insights.proof?.totalPyqs ?? null;
  const courses = homeCourses();
  const coursesHref = courses && `${courses.base}/learn/courses`;
  const faqs = homeFaqs(courses);
  const footer = [
    { title: "Practice", links: [
      { href: "/dashboard/practice?paper=gs", label: "Decode PYQs" },
      { href: "/pyqs/cds", label: "CDS PYQs" },
      { href: "/pyqs/capf", label: "CAPF PYQs" },
      { href: "/dashboard", label: "Dashboard" },
    ] },
    { title: "Mock tests", links: [
      { href: "/mock-tests", label: "DP Mock Tests" },
      { href: "/mock-tests/cds", label: "CDS Mock Tests" },
      { href: "/mock/capf-p1", label: "CAPF Paper I Mock" },
      { href: "/mock-tests/nda", label: "NDA Mock Tests" },
      { href: "/afcat", label: "AFCAT Mock Tests" },
    ] },
    ...(courses ? [{ title: "Courses", links: courses.list.map((c) => ({ href: `${courses.base}/learn/courses/${c.sku}`, label: `${c.title} Course` })) }] : []),
    { title: "Free resources", links: [
      { href: "/current-affairs", label: "Current Affairs" },
      ...(capsule ? [{ href: `/current-affairs/monthly/${capsule.edition}`, label: "Monthly Capsule" }] : []),
      { href: "/library", label: "Free Library" },
      { href: "/exams/cds", label: "CDS Exam" },
      { href: "/exams/capf", label: "CAPF Exam" },
      { href: "/exams/afcat", label: "AFCAT Exam Guide" },
    ] },
    { title: "Company", links: [
      { href: "/about", label: "About" },
      { href: "/auth/login", label: "Login" },
    ] },
  ];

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
      <TrustSection faqs={faqs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }).replace(/</g, "\\u003c") }} />
      <FinalCta />

      {/* Crawlable public hubs: exam, subject, mock and current-affairs links */}
      <PublicExploreLinks compact className="border-t border-white/15 bg-ink text-slate-300" />

      <footer className="border-t border-white/15 bg-ink pb-32 pt-14 text-slate-300">
        <div className={WRAP}>
          <div className="grid gap-10 xl:grid-cols-[1fr_2.4fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <DPLogo lit className="h-8 w-auto" />
                <span className="font-bold text-white">Defence Pathshala</span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed">Free PYQ practice, UPSC-pattern mocks and post-mock analysis for CDS, CAPF AC, NDA and AFCAT.</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed">Built by {FOUNDER.name}. {FOUNDER.line}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {footer.map((col) => (
                <div key={col.title}>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brass-soft">{col.title}</p>
                  <ul className="mt-2">
                    {col.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 text-sm transition-colors hover:text-white">{l.label}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10 border-t border-white/20 pt-6">
            <p className="mb-3 text-sm font-medium text-white">Connect with Defence Pathshala</p>
            <SocialLinks theme="dark" />
          </div>
        </div>
      </footer>
    </main>
  );
}
