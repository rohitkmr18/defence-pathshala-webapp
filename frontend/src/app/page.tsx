import type { Metadata } from "next";
import Link from "next/link";
import { Marcellus } from "next/font/google";
import { Suspense } from "react";
import HomeCurrentAffairs, { CurrentAffairsEntries } from "@/components/home/HomeCurrentAffairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { getHomeInsights } from "@/lib/home-insights";
import { homeCourses } from "@/lib/learn/home";
import { FOUNDER } from "@/lib/brand";
import HeroSection from "@/components/home/HeroSection";
import { homeFaqs } from "@/components/home/homeFaqs";
import DPLogo from "@/components/common/DPLogo";
import { capfEvaluationOpen } from "@/components/common/StudyReleaseLinks";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";
import SocialLinks from "@/components/public/SocialLinks";
import LandingNav from "@/components/home/landing/LandingNav";
import CoursesShowcase from "@/components/home/landing/CoursesShowcase";
import DebriefSection from "@/components/home/landing/DebriefSection";
import PyqIntelSection from "@/components/home/landing/PyqIntelSection";
import CommandCentreSection from "@/components/home/landing/CommandCentreSection";
import LiveQuestion from "@/components/home/landing/LiveQuestion";
import TrustSection from "@/components/home/landing/TrustSection";
import FinalCta from "@/components/home/landing/FinalCta";
import StickyMobileCta from "@/components/home/landing/StickyMobileCta";
import { WRAP } from "@/components/home/landing/ui";

/** Roman capitals and figures, like the lettering on an academy honour board. Loaded on this page only. */
const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-marcellus", display: "swap" });

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const capsule = latestMonthlyCapsule();
  const insights = await getHomeInsights();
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
    <main className={`${marcellus.variable} min-h-screen bg-parade text-coal [--focus-ring:currentColor] selection:bg-coal selection:text-khaki`} style={{ overflowX: "clip" }}>
      <LandingNav coursesHref={coursesHref} />
      <HeroSection courses={courses && { href: "#courses", price: courses.price }} />
      <LiveQuestion proof={insights.proof} />
      <PyqIntelSection heatmaps={insights.heatmaps} />
      <DebriefSection capfEvaluation={capfEvaluationOpen()} />
      {courses && <CoursesShowcase {...courses} />}
      <CommandCentreSection />
      <Suspense fallback={<CurrentAffairsEntries />}><HomeCurrentAffairs /></Suspense>
      <TrustSection faqs={faqs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }).replace(/</g, "\\u003c") }} />
      <FinalCta courses={courses && coursesHref ? { href: coursesHref } : null} />

      {/* Crawlable public hubs: exam, subject, mock and current-affairs links */}
      <PublicExploreLinks compact className="bg-parade" />

      <footer className="bg-coal pb-28 pt-14 text-sand lg:pb-14">
        <div className={WRAP}>
          <div className="grid gap-10 xl:grid-cols-[1fr_2.4fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <DPLogo className="h-7 w-auto" color="var(--color-ivory)" />
                <span className="font-semibold text-ivory">Defence Pathshala</span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed">Free PYQ practice, UPSC-pattern mocks and post-mock analysis for CDS, CAPF AC, NDA and AFCAT.</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed">Built by {FOUNDER.name}. {FOUNDER.line}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {footer.map((col) => (
                <div key={col.title}>
                  <p className="text-sm font-semibold text-ivory">{col.title}</p>
                  <ul className="mt-2">
                    {col.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 text-sm transition-colors hover:text-ivory">{l.label}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10 border-t border-ivory/20 pt-6">
            <p className="mb-3 text-sm font-medium text-ivory">Connect with Defence Pathshala</p>
            <SocialLinks theme="dark" />
          </div>
        </div>
      </footer>
      <StickyMobileCta />
    </main>
  );
}
