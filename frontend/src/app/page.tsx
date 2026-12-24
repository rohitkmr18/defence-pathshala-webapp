import type { Metadata } from "next";
import Link from "next/link";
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
import TrustSection from "@/components/home/landing/TrustSection";
import FaqSection from "@/components/home/landing/FaqSection";
import FinalCta from "@/components/home/landing/FinalCta";
import StickyMobileCta from "@/components/home/landing/StickyMobileCta";
import { WRAP } from "@/components/home/landing/ui";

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
    <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white" style={{ overflowX: "clip" }}>
      <LandingNav coursesHref={coursesHref} />
      <HeroSection proof={insights.proof} courses={courses && { href: "#courses", price: courses.price }} />
      {courses && <CoursesShowcase {...courses} />}
      <DebriefSection capfEvaluation={capfEvaluationOpen()} />
      <PyqIntelSection heatmaps={insights.heatmaps} />
      <CommandCentreSection />
      <Suspense fallback={<CurrentAffairsEntries />}><HomeCurrentAffairs /></Suspense>
      <TrustSection />
      <FaqSection faqs={faqs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
      }).replace(/</g, "\\u003c") }} />
      <FinalCta courses={courses && coursesHref ? { href: coursesHref, price: courses.price } : null} />

      {/* Crawlable public hubs: exam, subject, mock and current-affairs links */}
      <PublicExploreLinks compact className="bg-field" />

      <footer className="bg-ink pb-28 pt-12 text-slate-400 lg:pb-12">
        <div className={WRAP}>
          <div className="grid gap-10 lg:grid-cols-[1fr_2.4fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-white p-1"><DPLogo className="h-6 w-auto" /></span>
                <span className="font-semibold text-white">Defence Pathshala</span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed">Free PYQ practice, UPSC-pattern mocks and post-mock analysis for CDS, CAPF AC, NDA and AFCAT.</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed">Built by {FOUNDER.name}. {FOUNDER.line}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {footer.map((col) => (
                <div key={col.title}>
                  <p className="text-sm font-semibold text-white">{col.title}</p>
                  <ul className="mt-2">
                    {col.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 text-sm transition-colors hover:text-white">{l.label}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6">
            <p className="mb-3 text-sm font-medium text-slate-300">Connect with Defence Pathshala</p>
            <SocialLinks theme="dark" />
          </div>
        </div>
      </footer>
      <StickyMobileCta />
    </main>
  );
}
