import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import HomeCurrentAffairs, { CurrentAffairsEntries } from "@/components/home/HomeCurrentAffairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { getHomeInsights } from "@/lib/home-insights";
import { FOUNDER } from "@/lib/brand";
import HeroSection from "@/components/home/HeroSection";
import ObjectionAndFinalCtaSection from "@/components/home/ObjectionAndFinalCtaSection";
import { HOME_FAQS } from "@/components/home/homeFaqs";
import DPLogo from "@/components/common/DPLogo";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";
import SocialLinks from "@/components/public/SocialLinks";
import { MotionProvider } from "@/components/home/landing/motion";
import LandingNav from "@/components/home/landing/LandingNav";
import PremiumMocksTeaser from "@/components/home/landing/PremiumMocksTeaser";
import ProofStrip from "@/components/home/landing/ProofStrip";
import DpLoopSection from "@/components/home/landing/DpLoopSection";
import PyqIntelSection from "@/components/home/landing/PyqIntelSection";
import DebriefSection from "@/components/home/landing/DebriefSection";
import CommandCentreSection from "@/components/home/landing/CommandCentreSection";
import WhyDefencePathshalaSection from "@/components/home/landing/WhyDefencePathshalaSection";
import VerificationSection from "@/components/home/landing/VerificationSection";
import FounderSection from "@/components/home/landing/FounderSection";
import CoverageMatrix from "@/components/home/landing/CoverageMatrix";
import StickyMobileCta from "@/components/home/landing/StickyMobileCta";
import { PublicCoursesEntry, PublicCapfEvaluationEntry } from "@/components/common/StudyReleaseLinks";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const capsule = latestMonthlyCapsule();
  const insights = await getHomeInsights();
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
    <MotionProvider>
      {/* overflow-x: clip (not hidden) keeps the landing's sticky scroll-story working. */}
      <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white" style={{ overflowX: "clip" }}>
        <LandingNav />
        <HeroSection />
        <ProofStrip proof={insights.proof} />
        <PublicCoursesEntry />
        <DpLoopSection />
        <PremiumMocksTeaser />
        <PyqIntelSection heatmaps={insights.heatmaps} />
        <DebriefSection />
        <PublicCapfEvaluationEntry />
        <CommandCentreSection />
        <WhyDefencePathshalaSection />
        <VerificationSection />
        <FounderSection />
        <Suspense fallback={<CurrentAffairsEntries />}><HomeCurrentAffairs /></Suspense>
        <CoverageMatrix />
        <ObjectionAndFinalCtaSection />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: HOME_FAQS.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
        }).replace(/</g, "\\u003c") }} />

        {/* ── Crawlable public hubs: exam, subject, mock and current-affairs links ── */}
        <PublicExploreLinks className="border-t border-slate-200/80 bg-slate-50" />

        <footer className="bg-ink px-4 pb-28 pt-14 text-slate-400 sm:px-6 lg:pb-12">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-white p-1"><DPLogo className="h-7 w-auto" /></span>
                  <span className="font-bold text-white">Defence Pathshala</span>
                </div>
                <p className="dp-description mt-4 max-w-xs text-sm leading-relaxed">Free PYQ practice, UPSC-pattern mocks and post-mock analysis for CDS, CAPF AC, NDA and AFCAT.</p>
                <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-slate-500">Built by {FOUNDER.name}<br />{FOUNDER.line}</p>
              </div>
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
                {footer.map((col) => (
                  <div key={col.title}>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brass-soft">{col.title}</p>
                    <ul className="mt-3 space-y-2">
                      {col.links.map((l) => <li key={l.href}><Link href={l.href} className="text-sm transition hover:text-white">{l.label}</Link></li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-12 border-t border-white/10 pt-6">
              <p className="mb-3 text-sm font-semibold text-slate-300">Connect with Defence Pathshala</p>
              <SocialLinks />
            </div>
          </div>
        </footer>
        <StickyMobileCta />
      </main>
    </MotionProvider>
  );
}
