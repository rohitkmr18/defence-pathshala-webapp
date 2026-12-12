import Link from "next/link";
import { dashboardSectionalFocus } from "@/lib/mock/dashboard-practice";
import { isCdsDiagnosticPreset } from "@/lib/mock/cds-diagnostic";
import { ArrowRight, BookOpen, ClipboardList, Coins, Layers3 } from "lucide-react";
import { pageMetadata } from "@/lib/seo-metadata";
import { loadAfcatPublicMocks, loadCapfPublicMocks, loadCdsPublicMocks, loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import MocksHub from "@/components/mock/MocksHub";
import { fullMockOffer, type HubMock } from "@/lib/mock/full-hub-model";
import { loadFullHubPersonal } from "@/lib/mock/full-hub-server";
import SectionalPreview from "@/components/mock/SectionalPreview";
import MockAnalysisDemo from "@/components/mock/MockAnalysisDemo";
import HubHeroActions from "@/components/mock/HubHeroActions";

import { isWalletProjectAllowed, walletEnabled, walletWelcomeClaimEnabled } from "@/lib/wallet/config";
import { walletAdmin, walletRPC } from "@/lib/wallet/server";
import { createClient } from "@/lib/supabase/server";
import MockWelcomeLink from "@/components/mock/MockWelcomeLink";
import { encodePaidMockIntent, parsePaidMockIntent, type FullMockIntent } from "@/lib/mock/paid-mock-intent";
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
export default async function MockTestsHub({ searchParams }: { searchParams: Promise<{ mode?: string | string[]; exam?: string | string[]; paper?: string | string[]; start?: string | string[]; intent?: string | string[] }> }) {
  const { mode, exam, paper, start, intent: rawIntent } = await searchParams;
  const routeIntent = parsePaidMockIntent(rawIntent);
  const initialIntent = routeIntent?.kind === "sectional" ? routeIntent : undefined;
  const sectionals = sectionalRuntime();
  const showSectionals = Boolean(sectionals);
  const sectionalMode = showSectionals && mode === "sectional";
  const modeNav = showSectionals ? <MockModeNav sectional={sectionalMode} /> : null;

  if (sectionalMode) {
    const focus = dashboardSectionalFocus(exam, paper);
    return <main className="min-h-screen bg-field"><div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {modeNav}
      <MockWelcomeOffer sectional />
      <SectionalPreview key={initialIntent ? encodePaidMockIntent(initialIntent) : isCdsDiagnosticPreset(start) ? "cds-diagnostic" : `selector-${focus.exam}-${focus.paperIndex}`} initialFocus={focus} initialIntent={initialIntent} cdsDiagnostic={isCdsDiagnosticPreset(start)} learnerPreview={sectionals?.learnerPreview === true} welcomeAvailable={walletWelcomeClaimEnabled()} />
      <MockModeFooter sectional />
    </div></main>;
  }

  const showWallet = walletEnabled();
  const [cds, capf, afcat, afcatDraft, ndaDrafts, ndaPlayable, ndaGat, mockPrices, afcatPrices] = await Promise.all([
    loadCdsPublicMocks(),
    loadCapfPublicMocks(),
    loadAfcatPublicMocks(),
    loadAfcatQaDraft().catch(() => null),
    ndaMathsAvailable() ? [] : loadNdaQaDrafts().catch(() => []),
    loadPublicMockCatalogue("nda-maths"),
    loadPublicMockCatalogue("nda-gat"),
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
    ...(ndaGat ?? []).map(m => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "NDA" as const, paper: "nda-gat" as const })),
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
  const offeredIntent = data.next?.coinPrice && data.paper ? parsePaidMockIntent(JSON.stringify({kind:"full",paper:data.paper,testId:data.next.id})) : null;

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {modeNav}
        <MockWelcomeOffer sectional={false} initialIntent={offeredIntent?.kind === "full" ? offeredIntent : undefined} />
        <header className="relative isolate overflow-hidden rounded-3xl bg-ink p-4 text-white shadow-xl shadow-slate-900/10 sm:p-7">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{showWallet ? "// Mock tests" : "// Free mock tests"}</p>
          <h1 className="mt-2 text-[1.6rem] font-black leading-[1.15] tracking-tight sm:text-4xl">Know where you’re losing marks before exam day</h1>
          <p className="dp-description mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Practise with exam-style questions that make you think twice: close options, familiar concepts in unfamiliar forms, and choices worth skipping. Finish with a clear plan for what to revise before your next attempt, not just another score.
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
              <p className="dp-description mt-1 text-sm text-slate-600">Sit any past CDS or CAPF paper under exam conditions, or browse the <Link href="/pyqs/cds" className="font-semibold text-blue-700 hover:underline">CDS PYQs</Link> and <Link href="/pyqs/capf" className="font-semibold text-blue-700 hover:underline">CAPF PYQs</Link>.</p>
            </div>
          </div>
          <Link href="/dashboard/practice?mode=full_paper" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white hover:bg-slate-800">
            Past papers <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
        {showSectionals && <MockModeFooter sectional={false} />}
      </div>
    </main>
  );
}

function loadUnlockPrices(engine: "mock" | "afcat") {
  return walletRPC<{ test_id: string; coin_price: number }[]>("dp_wallet_mock_prices", { p_engine: engine }).catch(() => []);
}
const mockModes = [
  { label: "Full Mocks", href: "/mock-tests", icon: ClipboardList },
  { label: "Sectional Tests", href: "/mock-tests?mode=sectional", icon: Layers3 },
] as const;

function MockModeNav({ sectional }: { sectional: boolean }) {
  return (
    <nav aria-label="Mock test modes" className="grid grid-cols-2 gap-1.5 rounded-2xl border border-brass/30 bg-ink p-1.5 shadow-sm">
      {mockModes.map(({ label, href, icon: Icon }, index) => {
        const active = sectional === (index === 1);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined}
          className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 text-center text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition-colors sm:gap-2 sm:text-sm ${active ? "bg-brass-soft text-ink shadow-sm" : "text-brass-soft hover:bg-white/10 hover:text-white"}`}>
          <Icon aria-hidden className="size-4 shrink-0" />{label}
        </Link>;
      })}
    </nav>
  );
}

function MockModeFooter({ sectional }: { sectional: boolean }) {
  const { href, icon: Icon } = mockModes[sectional ? 0 : 1];
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-brass/30 bg-ink p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-brass-soft"><Icon aria-hidden className="size-5" /></span>
        <div>
          <h2 className="font-black">{sectional ? "Ready for the full paper?" : "Focus on a topic first"}</h2>
          <p className="dp-description mt-1 text-sm text-slate-300">{sectional ? "Put your pacing and exam strategy to the test." : "Practise a specific topic before your next full mock."}</p>
        </div>
      </div>
      <Link href={href} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brass-soft px-4 text-sm font-bold text-ink hover:bg-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        {sectional ? "Attempt Full Mocks" : "Attempt Sectional Mocks"} <ArrowRight aria-hidden className="size-4 shrink-0" />
      </Link>
    </section>
  );
}

async function MockWelcomeOffer({ sectional, initialIntent }: { sectional: boolean; initialIntent?: FullMockIntent }) {
  const offer = await loadWelcomeOffer().catch(() => null);
  if (!offer) return null;
  const from = sectional ? "sectional-mocks" : "full-mocks";
  return (
    <aside aria-label="Welcome bonus" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-brass/35 bg-[#fbf6e4] px-4 py-2 text-ink">
      <p className="inline-flex items-center gap-2 text-sm font-semibold"><Coins aria-hidden className="size-5 shrink-0" /> Try sectional practice with your welcome bonus</p>
      <MockWelcomeLink from={from} learner={offer.audience === "learner"} coins={offer.coins} initialIntent={initialIntent} />
    </aside>
  );
}

async function loadWelcomeOffer(): Promise<{ audience:"guest" | "learner"; coins:30 | 50 } | null> {
  if (!isWalletProjectAllowed() || !walletWelcomeClaimEnabled()) return null;
  const auth = await createClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") return null;
  if (!user || user.is_anonymous) {
    const coins = await walletRPC<unknown>("dp_wallet_get_signup_bonus", {});
    return coins === 30 || coins === 50 ? { audience:"guest", coins } : null;
  }
  if (!user.email || !user.email_confirmed_at) return null;
  const [snapshot, profile] = await Promise.all([
    walletRPC<{ signup_claimed?: boolean; signup_bonus_coins?: number } | null>("dp_wallet_snapshot", { p_user: user.id }),
    walletAdmin().from("profiles").select("onboarding_completed").eq("id", user.id).maybeSingle(),
  ]);
  return !profile.error && profile.data?.onboarding_completed === true &&
    snapshot?.signup_claimed === false && (snapshot.signup_bonus_coins === 30 || snapshot.signup_bonus_coins === 50)
    ? { audience:"learner", coins:snapshot.signup_bonus_coins } : null;
}
