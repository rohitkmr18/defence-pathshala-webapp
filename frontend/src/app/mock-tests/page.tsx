import Link from "next/link";
import { ArrowRight, BookOpen, Check, ClipboardList, Crosshair } from "lucide-react";
import { pageMetadata } from "@/lib/seo-metadata";
import { loadAfcatPublicMocks, loadCapfPublicMocks, loadCdsPublicMocks, loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import MocksHub from "@/components/mock/MocksHub";
import { fullMockOffer, type HubMock } from "@/lib/mock/full-hub-model";
import { loadFullHubPersonal } from "@/lib/mock/full-hub-server";
import SectionalPreview from "@/components/mock/SectionalPreview";
import MockAnalysisDemo from "@/components/mock/MockAnalysisDemo";
import HubHeroActions from "@/components/mock/HubHeroActions";

import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { ndaMathsAvailable } from "@/lib/mock/project-guard";
import { loadNdaQaDrafts } from "@/lib/mock/nda-qa";
import { loadAfcatQaDraft } from "@/lib/afcat/qa-draft";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMetadata({ title: walletEnabled() ? "Defence Exam Mock Tests – CDS, CAPF and AFCAT" : "Free Defence Exam Mock Tests – CDS, CAPF and AFCAT", description: "Full-length CDS GK, CDS English, CAPF Paper I and AFCAT mock tests on the UPSC and IAF pattern, with timed practice, negative marking and topic-wise analysis.", path: "/mock-tests" }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

/** One hub for every published mock, with the learner's status per mock once signed in. */
export default async function MockTestsHub({ searchParams }: { searchParams: Promise<{ mode?: string | string[]; exam?: string | string[]; paper?: string | string[] }> }) {
  const { mode, exam, paper } = await searchParams;
  const sectionals = sectionalRuntime();
  const showSectionals = Boolean(sectionals);
  const sectionalMode = showSectionals && mode === "sectional";
  const modeNav = showSectionals ? <MockModeNavigation sectional={sectionalMode} /> : null;
  if (sectionalMode) {
    return <main className="min-h-screen bg-field"><div className="mx-auto max-w-6xl space-y-5 px-4 pb-8 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
      {modeNav}
      <SectionalPreview learnerPreview={sectionals?.learnerPreview === true} />
      <MockModeFooter sectional />
    </div></main>;
  }

  const showWallet = walletEnabled();
  const [cds, capf, afcat, afcatDraft, ndaDrafts, ndaPlayable, mockPrices, afcatPrices] = await Promise.all([
    loadCdsPublicMocks(),
    loadCapfPublicMocks(),
    loadAfcatPublicMocks(),
    loadAfcatQaDraft().catch(() => null),
    ndaMathsAvailable() ? [] : loadNdaQaDrafts().catch(() => []),
    loadPublicMockCatalogue("nda-maths"),
    showWallet ? loadUnlockPrices("mock") : [],
    showWallet ? loadUnlockPrices("afcat") : [],
  ]);
  const mockPricesById = new Map(mockPrices.map(({ test_id, coin_price }) => [test_id, coin_price]));
  const afcatPricesById = new Map(afcatPrices.map(({ test_id, coin_price }) => [test_id, coin_price]));
  const mocks: HubMock[] = [
    ...(cds ?? []).map((m) => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "CDS" as const, paper: m.paper_id })),
    ...(capf ?? []).map((m) => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "CAPF" as const, paper: m.paper_id })),
    ...(afcat ?? []).map((m) => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "AFCAT" as const })),
    ...(afcatDraft ? [{ id: afcatDraft.id, title: afcatDraft.title, questions: afcatDraft.expected_questions, durationSeconds: afcatDraft.duration_seconds, maxMarks: Number(afcatDraft.max_marks), exam: "AFCAT" as const, draftHref: "/mock-tests/afcat-review" }] : []),
    ...(ndaPlayable ?? []).map(m => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "NDA" as const, paper: "nda-maths" as const })),
    ...ndaDrafts.map((m) => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "NDA" as const, draftHref: `/mock-tests/nda-maths/${m.code}` })),
  ].map((mock) => ({
    ...mock,
    coinPrice: (mock.exam === "AFCAT" ? afcatPricesById : mockPricesById).get(mock.id),
  }));

  const showDemo = showWallet && mocks.some((mock) => mock.coinPrice != null);
  const personal = await loadFullHubPersonal(mocks,showWallet).catch(()=>null);
  const view = fullMockOffer(mocks,exam,paper,personal?.progress??new Map(),personal?.access??new Map(),personal?.purchasedAt??new Map());
  // Only the next offer and the learner’s own mocks cross the server/client boundary.
  const data = personal ? view : {...view,next:null,library:[]};

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-6xl space-y-5 px-4 pb-8 pt-4 sm:space-y-6 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
        {modeNav}
        <header className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-ink to-[#172b49] p-5 text-white shadow-xl shadow-slate-900/10 sm:p-8">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
          <p className="inline-flex items-center gap-2 rounded-full border border-indigo-300/25 bg-indigo-300/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-100"><ClipboardList aria-hidden className="size-3.5" />{showWallet ? "// Mock tests" : "// Free mock tests"}</p>
          <h1 className="mt-3 max-w-2xl text-[1.8rem] font-black leading-[1.1] tracking-tight sm:text-4xl">Know where you’re losing marks before exam day</h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Sit a complete paper under exam conditions, then see which topics and decisions cost you marks.
          </p>
          <ul aria-label="What every mock includes" className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-100">
            {["Real timer", "Negative marking", "Topic and time breakdown", "Explanations and priorities"].map((t) => (
              <li key={t} className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1">{t}</li>
            ))}
          </ul>
          {showDemo && <p className="mt-2.5 text-[11px] text-slate-300">Some mocks unlock with coins. Choose a paper to see the price of your next mock.</p>}
          <HubHeroActions hasDemo={showDemo} />
        </header>

        {showDemo && !view.paper && <MockAnalysisDemo paper="cds-gk" />}

        <div id="available-mocks" tabIndex={-1} className="scroll-mt-20 focus:outline-none">
          {mocks.length ? (
            <MocksHub data={data} unavailable={!personal} />
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">Mocks are being published. Meanwhile, sit a past UPSC paper below.</p>
          )}
        </div>

        <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ink text-brass-soft"><BookOpen className="h-5 w-5" /></span>
            <div>
              <h2 className="font-black text-slate-900">Practise with previous year papers</h2>
              <p className="mt-1 text-sm text-slate-600">Sit any past CDS or CAPF paper under exam conditions, or browse the <Link href="/pyqs/cds" className="font-semibold text-blue-700 hover:underline">CDS PYQs</Link> and <Link href="/pyqs/capf" className="font-semibold text-blue-700 hover:underline">CAPF PYQs</Link>.</p>
            </div>
          </div>
          <Link href="/dashboard/practice?mode=full_paper" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            Past papers <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
        {showSectionals && <MockModeFooter sectional={false} />}
      </div>
    </main>
  );
}

const MOCK_MODES = [
  { label: "Full Mocks", description: "Complete exam papers", href: "/mock-tests", icon: ClipboardList,
    current: "border-indigo-800 bg-indigo-800 text-white shadow-sm", idle: "border-indigo-200 bg-indigo-50 text-indigo-950 hover:bg-indigo-100",
    secondaryCurrent: "text-indigo-100", secondaryIdle: "text-indigo-800",
    button: "bg-indigo-800 text-white hover:bg-indigo-900", panel: "border-indigo-200 bg-indigo-50",
    footerTitle: "Ready to sit a complete paper?", footerText: "Switch to an exam-length mock and put your pacing to the test." },
  { label: "Sectional Tests", description: "Targeted topic practice", href: "/mock-tests?mode=sectional", icon: Crosshair,
    current: "border-teal-800 bg-teal-800 text-white shadow-sm", idle: "border-teal-200 bg-teal-50 text-teal-950 hover:bg-teal-100",
    secondaryCurrent: "text-teal-100", secondaryIdle: "text-teal-800",
    button: "bg-teal-800 text-white hover:bg-teal-900", panel: "border-teal-200 bg-teal-50",
    footerTitle: "Want to work on a weak topic?", footerText: "Switch to a shorter timed set focused on a subject or topic." },
] as const;

function MockModeNavigation({ sectional }: { sectional: boolean }) {
  return (
    <nav aria-label="Mock test modes" className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm sm:gap-3 sm:p-2">
      {MOCK_MODES.map(({ label, description, href, icon: Icon, current, idle, secondaryCurrent, secondaryIdle }, index) => {
        const active = sectional === (index === 1);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-14 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 motion-safe:transition-colors sm:min-h-16 sm:gap-3 sm:px-4 ${active ? current : idle}`}>
            <Icon aria-hidden className="size-4 shrink-0 sm:size-5" />
            <span className="min-w-0">
              <span className="block text-xs font-extrabold leading-tight sm:text-sm">{label}</span>
              <span className={`mt-0.5 hidden text-xs font-medium leading-tight sm:block ${active ? secondaryCurrent : secondaryIdle}`}>{description}</span>
            </span>
            {active && <Check aria-hidden className="ml-auto size-3.5 shrink-0 sm:size-4" />}
          </Link>
        );
      })}
    </nav>
  );
}

function MockModeFooter({ sectional }: { sectional: boolean }) {
  const target = MOCK_MODES[sectional ? 0 : 1];
  const Icon = target.icon;
  return (
    <footer aria-label="Switch mock test mode" className={`flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${target.panel}`}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-ink"><Icon aria-hidden className="size-5" /></span>
        <div>
          <h2 className="font-black text-ink">{target.footerTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{target.footerText}</p>
        </div>
      </div>
      <Link href={target.href} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 motion-safe:transition-colors ${target.button}`}>
        {target.label} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </footer>
  );
}

function loadUnlockPrices(engine: "mock" | "afcat") {
  return walletRPC<{ test_id: string; coin_price: number }[]>("dp_wallet_mock_prices", { p_engine: engine }).catch(() => []);
}
