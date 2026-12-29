import Link from "@/components/common/AppLink";
import { dashboardSectionalFocus } from "@/lib/mock/dashboard-practice";
import { isCdsDiagnosticPreset } from "@/lib/mock/cds-diagnostic";
import { ArrowRight, ClipboardList, Coins, Layers3 } from "lucide-react";
import { pageMetadata } from "@/lib/seo-metadata";
import { loadAfcatPublicMocks, loadCapfPublicMocks, loadCdsPublicMocks, loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import MocksHub from "@/components/mock/MocksHub";
import { fullMockOffer, type HubMock } from "@/lib/mock/full-hub-model";
import { loadFullHubPersonal } from "@/lib/mock/full-hub-server";
import SectionalPreview from "@/components/mock/SectionalPreview";
import HubHeroActions from "@/components/mock/HubHeroActions";

import { isWalletProjectAllowed, walletEnabled, walletWelcomeClaimEnabled } from "@/lib/wallet/config";
import { walletAdmin, walletRPC } from "@/lib/wallet/server";
import { cheapestPack, type PackRate } from "@/lib/wallet/rupee-hint";
import { createClient } from "@/lib/supabase/server";
import MockWelcomeLink from "@/components/mock/MockWelcomeLink";
import { FULL_MOCK_COINS, encodePaidMockIntent, parsePaidMockIntent, type FullMockIntent } from "@/lib/mock/paid-mock-intent";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { ndaMathsAvailable } from "@/lib/mock/project-guard";
import { loadNdaQaDrafts } from "@/lib/mock/nda-qa";
import { loadAfcatQaDraft } from "@/lib/afcat/qa-draft";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMetadata({ title: "Defence Exam Mock Tests: NDA, CDS, AFCAT & CAPF", description: "Practise timed full mocks and sectional tests for NDA, CDS, AFCAT and CAPF. Review where you lost marks and know what to revise next.", path: "/mock-tests" }),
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
      <SectionalPreview key={initialIntent ? encodePaidMockIntent(initialIntent) : isCdsDiagnosticPreset(start) ? "cds-diagnostic" : `selector-${focus.exam}-${focus.paperIndex}`} initialFocus={focus} initialIntent={initialIntent} cdsDiagnostic={isCdsDiagnosticPreset(start)} learnerPreview={sectionals?.learnerPreview === true} welcomeAvailable={walletWelcomeClaimEnabled()} welcomeOffer={<MockWelcomeOffer sectional />} />
      <MockModeFooter sectional />
    </div></main>;
  }

  const showWallet = walletEnabled();
  const [cds, capf, afcat, afcatDraft, ndaDrafts, ndaPlayable, ndaGat, mockPrices, afcatPrices, rechargePacks] = await Promise.all([
    loadCdsPublicMocks(),
    loadCapfPublicMocks(),
    loadAfcatPublicMocks(),
    loadAfcatQaDraft().catch(() => null),
    ndaMathsAvailable() ? [] : loadNdaQaDrafts().catch(() => []),
    loadPublicMockCatalogue("nda-maths"),
    loadPublicMockCatalogue("nda-gat"),
    showWallet ? loadUnlockPrices("mock") : [],
    showWallet ? loadUnlockPrices("afcat") : [],
    showWallet ? loadRechargePacks() : [],
  ]);
  const mockPricesById = new Map(mockPrices.map(({ test_id, coin_price }) => [test_id, coin_price]));
  const afcatPricesById = new Map(afcatPrices.map(({ test_id, coin_price }) => [test_id, coin_price]));
  const mocks: HubMock[] = [
    ...(cds ?? []).filter(m => m.paper_id !== "cds-maths" || mockPricesById.has(m.id)).map((m) => ({ id: m.id, code: m.code, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "CDS" as const, paper: m.paper_id })),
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

  const coinPrices = Array.from(new Set(mocks.flatMap(({ coinPrice }) => coinPrice == null ? [] : [coinPrice]))).sort((a, b) => a - b);
  const personal = await loadFullHubPersonal(mocks,showWallet).catch(()=>null);
  const view = fullMockOffer(mocks,exam,paper,personal?.progress??new Map(),personal?.access??new Map(),personal?.purchasedAt??new Map());
  // Only the next offer and the learner’s own mocks cross the server/client boundary.
  const data = personal ? view : {...view,next:null,library:[]};
  const showDemo = Boolean(personal && view.pattern) || (showWallet && coinPrices.length > 0 && !view.paper);
  const offeredIntent = data.next?.coinPrice && data.paper ? parsePaidMockIntent(JSON.stringify({kind:"full",paper:data.paper,testId:data.next.id})) : null;

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {modeNav}
        <header className="relative isolate overflow-hidden rounded-3xl bg-ink p-4 text-white shadow-xl shadow-slate-900/10 sm:p-7">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{showWallet ? "// Mock tests" : "// Free mock tests"}</p>
          <h1 className="mt-2 text-[1.6rem] font-black leading-[1.15] tracking-tight sm:text-4xl">Defence Exam Mock Tests for NDA, CDS, AFCAT and CAPF</h1>
          <p className="dp-description mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Practise with exam-style questions that make you think twice: close options, familiar concepts in unfamiliar forms, and choices worth skipping. Finish with a clear plan for what to revise before your next attempt, not just another score.
          </p>
          <ul aria-label="What every mock includes" className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-100">
            {["Real timer", "Negative marking", "Topic and time breakdown", "Explanations and priorities"].map((t) => (
              <li key={t} className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1">{t}</li>
            ))}
          </ul>
          <HubHeroActions hasDemo={showDemo} />
        </header>

        <div id="available-mocks" tabIndex={-1} className="scroll-mt-20 focus:outline-none">
          {mocks.length ? (
            <MocksHub
              data={data}
              unavailable={!personal}
              guest={personal?.guest === true}
              showDemo={showDemo}
              coinPrices={coinPrices}
              rechargePacks={rechargePacks}
              welcomeOffer={coinPrices.length > 0 ? <MockWelcomeOffer sectional={false} coinPrice={data.next?.coinPrice ?? coinPrices[coinPrices.length - 1]} initialIntent={offeredIntent?.kind === "full" ? offeredIntent : undefined} /> : undefined}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">Full mocks are being published. Check back soon.</p>
          )}
        </div>

        {!view.exam && <section aria-labelledby="mock-exam-guides" className="rounded-2xl border border-slate-200 bg-white p-5 text-ink sm:p-6">
          <h2 id="mock-exam-guides" className="text-xl font-black">Find the right mock for your exam</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">Choose a full mock to practise timing and question selection. Use a sectional test to work on one topic, then return to a full paper to see what improved.</p>
          <nav aria-label="Mock test guides by exam" className="mt-4">
            <ul className="grid gap-3 text-sm sm:grid-cols-2">
              <li><Link href="/mock-tests/nda" className="font-semibold underline underline-offset-4">NDA mock tests</Link><p className="mt-1 text-slate-700">Mathematics and General Ability Test (GAT) practice.</p></li>
              <li><Link href="/mock-tests/cds" className="font-semibold underline underline-offset-4">CDS mock tests</Link><p className="mt-1 text-slate-700">Timed English and General Knowledge papers, with sample questions.</p></li>
              <li><Link href="/afcat" className="font-semibold underline underline-offset-4">AFCAT mock tests</Link><p className="mt-1 text-slate-700">Full-paper practice and sample questions across the four AFCAT areas.</p></li>
              <li><Link href="/mock/capf-p1" className="font-semibold underline underline-offset-4">CAPF AC Paper I mock test</Link><p className="mt-1 text-slate-700">125 General Ability and Intelligence questions in two hours.</p></li>
            </ul>
          </nav>
        </section>}
        {showSectionals && <MockModeFooter sectional={false} />}
      </div>
    </main>
  );
}

async function loadRechargePacks(): Promise<PackRate[]> {
  // No learner ID: only the public-facing, enabled pack catalogue is needed, so guests see
  // rupee prices before they sign in.
  const snapshot = await walletRPC<{ plans?: { amount_paise: number; purchased: number; promotional: number }[] } | null>(
    "dp_wallet_snapshot", { p_user: null },
  ).catch(() => null);
  return (snapshot?.plans ?? []).flatMap((plan) => { const pack = cheapestPack([plan]); return pack ? [pack] : []; })
    .sort((a, b) => a.amountPaise - b.amountPaise);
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
        {sectional ? "Attempt Full Mock" : "Attempt Sectional Mocks"} <ArrowRight aria-hidden className="size-4 shrink-0" />
      </Link>
    </section>
  );
}

async function MockWelcomeOffer({ sectional, initialIntent, coinPrice }: { sectional: boolean; initialIntent?: FullMockIntent; coinPrice?: number }) {
  const offer = await loadWelcomeOffer().catch(() => null);
  if (!offer) return null;
  const from = sectional ? "sectional-mocks" : "full-mocks";
  return (
    <aside aria-label="Welcome bonus" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl border border-brass/35 bg-[#fbf6e4] px-4 py-2 text-ink">
      <p className="inline-flex items-center gap-2 text-sm font-semibold"><Coins aria-hidden className="size-5 shrink-0" /> {!sectional && offer.coins >= (coinPrice ?? FULL_MOCK_COINS) ? "Your welcome bonus covers your first full mock" : "Try sectional practice with your welcome bonus"}</p>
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
