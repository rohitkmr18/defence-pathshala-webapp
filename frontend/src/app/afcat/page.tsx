import Link from "@/components/common/AppLink";
import { walletEnabled } from "@/lib/wallet/config";
import { loadAfcatPublicMocks } from "@/lib/public-mock-inventory";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { firstFullMockFree, freeMockSentence } from "@/lib/wallet/free-offer";
import { AFCAT_SAMPLE_COUNT } from "@/lib/mock/afcat-sample-questions";

export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import ExamModeSwitcher from "@/components/layout/ExamModeSwitcher";
import AfcatCtaLink from "@/components/afcat/AfcatCtaLink";
import AfcatLandingTracker from "@/components/afcat/AfcatLandingTracker";
import AfcatMockCatalogue from "@/components/afcat/AfcatMockCatalogue";
import DPLogo from "@/components/common/DPLogo";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";
import { ArrowRight, BarChart3, BookOpenCheck, CheckCircle2, Clock3, ShieldCheck, Target } from "lucide-react";

const seoTitle = "AFCAT Mock Test 2027: Timed Online Practice";
const seoDescription = "Practise for AFCAT 2027 with a timed 100-question mock or shorter sectional tests. See your score, accuracy by section and what to revise next.";
// Used only while a new learner's welcome coins cover a full mock (see firstFullMockFree).
const freeTitle = "AFCAT Mock Test 2027: First Full Mock Free";
const freeDescription = `Take your first AFCAT 2027 full mock free: 100 questions, 120 minutes, 300 marks and section-wise analysis. Plus ${AFCAT_SAMPLE_COUNT} free sample questions with answers.`;
const fullMockHref = "/mock-tests?exam=AFCAT";
const sectionalHref = "/mock-tests?mode=sectional&exam=AFCAT";

export async function generateMetadata(): Promise<Metadata> {
  const free = firstFullMockFree();
  const title = free ? freeTitle : seoTitle;
  const description = free ? freeDescription : seoDescription;
  return {
    title,
    description,
    alternates: { canonical: "/afcat" },
    robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
    openGraph: {
      type: "website",
      url: "https://www.defencepathshala.in/afcat",
      siteName: "Defence Pathshala",
      title: `${title} | Defence Pathshala`,
      description,
      images: [{ url: "/og/afcat-full-mock-01.png", width: 1200, height: 630, alt: "Defence Pathshala AFCAT mock test preparation" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/afcat-full-mock-01.png"],
    },
  };
}

const benefits = [
  { icon: Target, title: "Attempt a realistic mock", description: "Practice with full-length AFCAT-pattern questions and a server-controlled exam timer." },
  { icon: BarChart3, title: "Understand your performance", description: "Review your score, section accuracy, individual answers and question time after submission." },
  { icon: BookOpenCheck, title: "Know what to revise", description: "Use your topic-level results to identify which concepts need attention before your next attempt." },
];

const sections = [
  "General Awareness",
  "English",
  "Numerical Ability",
  "Reasoning & Military Aptitude",
];

export default async function AfcatPage() {
  const paid = walletEnabled();
  const hasSectionals = Boolean(sectionalRuntime());
  const free = firstFullMockFree();
  // Load the published list for guests in both modes, so the page names the papers it offers.
  const publishedMocks = await loadAfcatPublicMocks();
  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <AfcatLandingTracker />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link href="/afcat" className="flex min-w-0 items-center gap-2 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
            <DPLogo className="h-8 w-auto shrink-0" />
            <span className="hidden sm:inline">Defence Pathshala</span>
            <span className="sr-only sm:hidden">Defence Pathshala AFCAT</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <Link href="/afcat/dashboard" className="inline-flex min-h-11 items-center text-xs font-bold text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm">My dashboard</Link>
            <ExamModeSwitcher compact />
          </div>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#081b35] text-white" aria-labelledby="afcat-hero">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-48 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-white/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-200">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> AFCAT preparation
          </p>
          <h1 id="afcat-hero" className="mt-5 max-w-4xl text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
            AFCAT Mock Test 2027. <span className="text-blue-300">Find where you’re losing marks.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
            Take a timed AFCAT full mock: 100 questions, 120 minutes and 300 marks. After you submit, see where negative marking cost you, how accurate you were in each section and what to revise next.{freeMockSentence()}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <AfcatCtaLink href={paid ? fullMockHref : "#available-mocks"} placement={paid ? "hero_full_mock" : "hero_catalogue"}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-blue-500 px-6 py-3 text-base font-extrabold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Attempt an AFCAT full mock <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </AfcatCtaLink>
            {hasSectionals && <AfcatCtaLink href={sectionalHref} placement="hero_sectional" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/20 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Try AFCAT sectional practice
            </AfcatCtaLink>}
            <Link href="/afcat/sample-questions" className="inline-flex min-h-12 items-center justify-center px-2 py-3 text-sm font-bold text-blue-200 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Or try {AFCAT_SAMPLE_COUNT} free sample questions
            </Link>
          </div>
          <p className="mt-6 flex max-w-xl items-start gap-2 text-xs leading-5 text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Independent AFCAT-pattern practice, not an official Indian Air Force examination or predicted cut-off.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16">
        {!paid && <AfcatMockCatalogue initialTests={publishedMocks ?? null} />}
        {paid && <section aria-labelledby="afcat-practice-heading" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 id="afcat-practice-heading" className="text-2xl font-black tracking-tight">Choose how to practise</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-black">Full-length AFCAT mock</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">Simulate the whole paper. Sign in to see your next available mock and its coin price before you unlock it.</p>
              <AfcatCtaLink href={fullMockHref} placement="practice_full_mock" className="mt-3 inline-flex min-h-11 items-center font-bold text-blue-700 underline">See my next full mock</AfcatCtaLink>
            </div>
            {hasSectionals && <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-black">AFCAT sectional tests</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">Practise one area at a time: English, General Awareness, Numerical Ability, or Reasoning. Choose 25 or 50 questions where available.</p>
              <AfcatCtaLink href={sectionalHref} placement="practice_sectional" className="mt-3 inline-flex min-h-11 items-center font-bold text-blue-700 underline">Choose an AFCAT section</AfcatCtaLink>
            </div>}
          </div>
          {publishedMocks && publishedMocks.length > 0 && (
            <div className="mt-6">
              <h3 className="font-black">AFCAT full mocks available now</h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {publishedMocks.map((m) => (
                  <li key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="font-bold">{m.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{m.expected_questions} questions · {Math.round(m.duration_seconds / 60)} minutes · {m.max_marks} marks</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-slate-600">{free ? "Your first full mock is covered by the welcome coins you get when you sign up. " : ""}Sign in to see the coin price of each mock before you unlock it.</p>
            </div>
          )}
        </section>}

        <section aria-labelledby="afcat-method-heading">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">A better practice loop</p>
            <h2 id="afcat-method-heading" className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Attempt. Analyse. Improve.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">One mock should tell you more than a score. Use evidence from your answers to decide what to study next.</p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <div key={title} className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="rounded-2xl bg-blue-50 p-3 text-blue-700"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <span className="font-mono text-sm font-bold text-slate-400">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-black tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="afcat-pattern-heading" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">Know the exam</p>
              <h2 id="afcat-pattern-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Four areas. One preparation journey.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">AFCAT tests four areas. Practise them under one clock in a full mock, or target a weaker area with sectional practice when available.</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
              <Clock3 className="h-4 w-4" aria-hidden="true" /> Timed practice
            </div>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {sections.map((name) => (
              <li key={name} className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" /> {name}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="afcat-faq-heading" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 id="afcat-faq-heading" className="text-2xl font-black">AFCAT mock test FAQs</h2>
          <dl className="mt-5 space-y-5">
            <div><dt className="font-bold">Where can I attempt an AFCAT mock test online?</dt><dd className="mt-1 text-sm leading-6 text-slate-700">Sign in to see your next available AFCAT mock or resume a previous attempt. {paid && "Full mocks that you have not unlocked yet show their coin price before you start."}</dd></div>
            <div><dt className="font-bold">Is the AFCAT mock test free?</dt><dd className="mt-1 text-sm leading-6 text-slate-700">{paid ? (free ? "Your first full mock is free: the welcome coins you get when you sign up cover it. Later full mocks and sectional tests cost coins, and each one shows its price before you unlock it." : "Each full mock and sectional test shows its coin price before you unlock it.") : "Yes. The AFCAT full mocks are currently free. Sign in to start, resume or review an attempt."} You can also practise <Link href="/afcat/sample-questions" className="font-semibold text-blue-700 underline">{AFCAT_SAMPLE_COUNT} free AFCAT sample questions with answers</Link> without signing in.</dd></div>
            <div><dt className="font-bold">What is the AFCAT written exam pattern?</dt><dd className="mt-1 text-sm leading-6 text-slate-700">The standard AFCAT written paper has 100 questions, 300 marks and two hours, with +3 for correct answers, −1 for incorrect answers and zero for unanswered questions. Refer to the applicable <a href="https://afcat.edcil.co.in/" className="font-semibold text-blue-700 underline">official AFCAT notification</a> for current rules.</dd></div>
            <div><dt className="font-bold">Can I analyse my performance after an AFCAT mock?</dt><dd className="mt-1 text-sm leading-6 text-slate-700">Yes. Review your score, section accuracy, answers, question timing and topic-level results after submitting.</dd></div>
            <div><dt className="font-bold">Are these official AFCAT papers?</dt><dd className="mt-1 text-sm leading-6 text-slate-700">No. They are independent AFCAT-pattern practice mocks, not official papers or predicted exam results.</dd></div>
          </dl>
          <p className="mt-5 text-sm text-slate-600">Explore <Link href="/mock-tests" className="font-semibold text-blue-700 underline">all defence mock tests</Link> or read the <Link href="/exams/afcat" className="font-semibold text-blue-700 underline">AFCAT eligibility, dates and syllabus guide</Link>.</p>
        </section>

        <section aria-labelledby="afcat-final-cta" className="rounded-3xl bg-[#0b2444] px-6 py-9 text-white sm:px-10">
          <h2 id="afcat-final-cta" className="text-2xl font-black tracking-tight sm:text-3xl">Ready to see where you stand?</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">Take a full mock under exam conditions. Then use the post-test analysis to decide what to revise before your next attempt.</p>
          <AfcatCtaLink href={paid ? fullMockHref : "#available-mocks"} placement={paid ? "footer_full_mock" : "footer_catalogue"}
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white hover:bg-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Start AFCAT practice <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </AfcatCtaLink>
        </section>

        <p className="text-xs leading-6 text-slate-500">
          Defence Pathshala prepares original AFCAT-pattern practice questions. It is not affiliated with the Indian Air Force or the official AFCAT examination. Scores are practice feedback, not exam-result predictions. Your answers and examination deadline are maintained by the server when you start a mock.
        </p>
      </div>
      <PublicExploreLinks className="border-t border-slate-200" heading="More defence exam practice" />
    </main>
  );
}
