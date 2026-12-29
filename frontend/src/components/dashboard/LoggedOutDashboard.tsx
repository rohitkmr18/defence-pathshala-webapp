import CurrentAffairsArchiveCard from "@/components/dashboard/CurrentAffairsArchiveCard";
import Link from "@/components/common/AppLink";
import DecodePyqTabs from "@/components/layout/DecodePyqTabs";
import {
  ArrowRight, CheckCircle2, ClipboardCheck, Flame, Lock, Radar, Target, Vault,
} from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import GuestScienceLesson from "@/components/learn/GuestScienceLesson";
import { getHomeInsights } from "@/lib/home-insights";
import { homeCourses } from "@/lib/learn/home";

const SIGNUP = authUrl("/auth/signup", "/dashboard");
const LOGIN = authUrl("/auth/login", "/dashboard");

const unlocks = [
  { icon: Flame, title: "Every answer saved", copy: "Your accuracy, net score, practice time and daily streak, kept across devices." },
  { icon: Target, title: "Weak topics, ranked", copy: "After three answers in a topic, DP ranks it against how often UPSC asks it." },
  { icon: Vault, title: "Mistakes Vault", copy: "Every wrong answer collected by subject, ready to re-drill until it sticks." },
  { icon: ClipboardCheck, title: "Full-paper debrief", copy: "Net marks with negatives, recoverable marks and your score trend across mocks." },
];

/** Signed-out view of /dashboard: shows what the Command Centre does and asks for a free account. */
export default async function LoggedOutDashboard() {
  // Same published-PYQ figure as the landing page.
  const pyqCount = await getHomeInsights().then((insights) => insights.proof?.totalPyqs ?? null).catch(() => null);
  const courses = homeCourses();
  const pyqs = pyqCount ? `${pyqCount.toLocaleString("en-IN")} official PYQs` : "Official PYQs";

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-10">
        <DecodePyqTabs dashboard showSubjects={false} />
        {courses && <GuestScienceLesson base={courses.base} courses={courses.list.map(({ sku, title }) => ({ sku, title }))} />}
      </div>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-blue-600/25 blur-[110px]" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-10 lg:py-16">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{"// Command Centre"}</p>
            <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              Your preparation,
              <span className="block text-brass-soft">tracked like an operation.</span>
            </h1>
            <p className="dp-description mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Sign in free and every PYQ you answer builds your record: what you have covered, where you lose marks, and one clear next move each day.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={SIGNUP} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brass px-6 py-3 text-sm font-black text-ink shadow-lg shadow-black/20 transition hover:bg-brass-soft">
                Create free account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href={LOGIN} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                I have an account
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-300">
              {["Free", "Email code, no password", "CDS · CAPF AC · NDA · AFCAT"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />{item}</li>
              ))}
            </ul>
          </div>

          {/* Locked preview: example numbers, clearly labelled. */}
          <div className="relative" aria-label="Example of a signed-in Command Centre">
            <div aria-hidden className="pointer-events-none select-none rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/30">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">Example learner</p>
                <span className="rounded-full bg-brass/15 px-2.5 py-0.5 text-[10px] font-bold text-brass-soft">CDS · GS</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[["Answers", "412"], ["Accuracy", "68%"], ["Streak", "9 days"]].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">{k}</p>
                    <p className="mt-1 text-xl font-black">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex h-10 items-end gap-[3px]">
                {[3, 5, 0, 6, 8, 4, 0, 7, 9, 6, 5, 0, 8, 10, 7, 6, 9, 0, 5, 8, 10, 9, 7, 8, 6, 9, 10, 8].map((n, i) => (
                  <span key={i} className={`flex-1 rounded-sm ${n ? "bg-brass/80" : "bg-white/10"}`} style={{ height: n ? `${25 + n * 7.5}%` : "20%" }} />
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-soft">Next move</p>
                <p className="mt-1 font-bold">Strengthen Indian Polity · Parliament</p>
                <p className="text-xs text-slate-400">42% over 12 answers · 61 PYQs exist</p>
              </div>
              <div className="mt-3 space-y-2">
                {[["Economy", 74], ["Geography", 61], ["History", 47]].map(([s, v]) => (
                  <div key={s as string}>
                    <div className="flex justify-between text-xs text-slate-300"><span>{s}</span><span>{v}%</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400/80" style={{ width: `${v}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-x-6 -bottom-5 flex items-center justify-center gap-2 rounded-2xl border border-brass/30 bg-ink/95 px-4 py-3 text-sm font-bold text-white shadow-xl backdrop-blur">
              <Lock className="h-4 w-4 text-brass" /> Yours fills in from your first answer
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-10"><CurrentAffairsArchiveCard /></div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Unlocks when you sign in</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Four things a notebook cannot do for you</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {unlocks.map(({ icon: Icon, title, copy }) => (
            <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-brass-soft"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 font-black text-slate-900">{title}</h3>
              <p className="dp-description mt-1.5 text-sm leading-relaxed text-slate-600">{copy}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="dp-description font-bold text-slate-900">Not ready yet? Decode is open to everyone.</p>
            <p className="dp-description mt-1 text-sm text-slate-600">Browse {pyqs} by exam, subject and topic. Answers you give without an account are not saved.</p>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
            <Link href="/dashboard/question-bank" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50">
              <Radar className="h-4 w-4" /> Try Decode
            </Link>
            <Link href={SIGNUP} className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-slate-800">
              Save my progress <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
