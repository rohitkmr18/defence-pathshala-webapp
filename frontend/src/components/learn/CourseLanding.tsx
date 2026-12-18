"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Award, Download, BookOpenText, CalendarClock, Check, CheckCircle2, ChevronDown, Eye, FileText,
  Lock, PlayCircle, ListChecks, ShieldCheck, Smartphone, Target,
} from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import { rupees, type CatalogueCourse } from "@/lib/learn/catalogue";
import { buyCourse, owns, storePost, type StoreStatus } from "@/app/learn/courses/store-client";
import TrailerPlayer from "./TrailerPlayer";
import SubjectRail from "./SubjectRail";
import FreeLesson from "./FreeLesson";

const STEPS = [
  { icon: PlayCircle, title: "Watch", note: "A 2–3 minute lesson on one idea, with speed control and resume." },
  { icon: FileText, title: "Revise", note: "A revision sheet with the formulas, diagrams and traps to remember." },
  { icon: ListChecks, title: "Practise", note: "Exam-style MCQs right after the lesson, each with an explanation." },
  { icon: Award, title: "Prove", note: "A graded test closes every module. Score 70% to complete it." },
];

export default function CourseLanding({ course: c }: { course: CatalogueCourse }) {
  const router = useRouter();
  const [status, setStatus] = useState<StoreStatus>();
  const [guest, setGuest] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState<number>(0);
  const [freeLesson, setFreeLesson] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const owned = enrolled || owns(status, c.sku);
  const next = `/learn/courses/${c.sku}`;

  useEffect(() => {
    storePost<StoreStatus>("status")
      .then(setStatus)
      .catch((e: Error) => (e.message === "401" ? setGuest(true) : setStatus({ enabled: false, history: [] })));
    // Access can also come from a grant, not only a purchase.
    fetch("/api/learn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "list" }) })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: { id: string }[]) => setEnrolled(list.some((x) => c.courseIds.includes(x.id))))
      .catch(() => {});
  }, [c.courseIds]);

  async function enrol() {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      if (await buyCourse(c.sku, c.title, c.accessDays)) router.push("/learn/courses");
    } catch {
      setMsg("Payment confirmation is pending. Refresh in a minute before trying again.");
    } finally {
      setBusy(false);
    }
  }

  const cta = owned ? (
    <Link href="/learn/courses" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-extrabold text-white hover:bg-emerald-700">Go to course <ArrowRight aria-hidden className="size-4" /></Link>
  ) : guest ? (
    <Link href={authUrl("/auth/login", next)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass">Sign in to enrol · {rupees(c.pricePaise)}</Link>
  ) : (
    <button type="button" onClick={enrol} disabled={busy || !status?.enabled} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass disabled:cursor-not-allowed disabled:opacity-60">
      {busy ? "Opening checkout…" : status && !status.enabled ? "Enrolment opens soon" : `Enrol now · ${rupees(c.pricePaise)}`}
    </button>
  );

  const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div className="-mx-4 -mt-4 pb-24 sm:mx-0 sm:mt-0 lg:pb-8">
      <div className="px-4 pb-4 pt-4 sm:px-0 sm:pt-0"><SubjectRail active={c.sku} /></div>
      {/* Hero: the trailer is the first thing a learner sees. */}
      <section className="relative isolate overflow-hidden bg-ink text-white sm:rounded-3xl">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div className="grid gap-6 px-4 py-6 sm:px-8 sm:py-9 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          <div className="lg:order-last">
            <TrailerPlayer sku={c.sku} label={`${c.title}: what this course covers`} />
          </div>
          <div>
            <Link href="/learn/courses" className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"><ArrowLeft aria-hidden className="size-3.5" /> All courses</Link>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.exams.map((e) => <span key={e} className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ring-1 ring-white/15">{e}</span>)}
            </div>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{c.title}</h1>
            <p className="mt-1 text-base font-semibold text-brass-soft">{c.tagline}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">{c.intro}</p>
            <dl className="mt-5 grid max-w-lg grid-cols-4 gap-2">
              {[
                [`${c.stats.videos}`, "video lessons"],
                [`${c.stats.minutes} min`, "of video"],
                [`${c.stats.readings}`, "revision sheets"],
                [c.stats.mcqs, "MCQs"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-xl bg-white/[.06] p-2.5 ring-1 ring-white/10">
                  <dd className="text-lg font-black tabular-nums sm:text-xl">{v}</dd>
                  <dt className="text-[11px] leading-tight text-slate-400">{l}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-5 grid max-w-sm gap-2">
              <div className="hidden sm:grid">{cta}</div>
              {!owned && <button type="button" onClick={() => { setFreeLesson(true); setTimeout(() => document.getElementById("free-lesson")?.scrollIntoView({ behavior: "smooth" }), 50); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-extrabold text-white hover:bg-white/10"><Eye aria-hidden className="size-4" /> Try lesson 1 free: video, sheet and quiz</button>}
            </div>
            {msg && <p role="status" className="mt-3 text-sm text-amber-200">{msg}</p>}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 px-4 sm:px-0 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {freeLesson && (
            <section id="free-lesson" aria-label="Free first lesson" className="scroll-mt-20 rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
              <FreeLesson sku={c.sku} fallbackTitle={c.modules[0].lessons[0]} onEnrol={() => document.getElementById("syllabus-title")?.scrollIntoView({ behavior: "smooth" })} />
            </section>
          )}

          <section aria-labelledby="learn-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 id="learn-title" className="text-xl font-black tracking-tight text-ink">What you’ll be able to do</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {c.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5 text-sm leading-relaxed text-slate-700"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" strokeWidth={3} />{o}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="how-title" className="space-y-3">
            <h2 id="how-title" className="text-xl font-black tracking-tight text-ink">How every lesson works</h2>
            <ol className="grid gap-3 sm:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="font-mono text-[10px] font-bold text-slate-400">0{i + 1}</span>
                  <s.icon aria-hidden className="mt-1 size-6 text-ink" />
                  <p className="mt-2 font-extrabold text-ink">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.note}</p>
                </li>
              ))}
            </ol>
          </section>

          {c.tracks && (
            <section aria-labelledby="tracks-title" className="rounded-3xl bg-ink-2 p-5 text-white sm:p-6">
              <h2 id="tracks-title" className="flex items-center gap-2 text-lg font-black"><Target aria-hidden className="size-5 text-brass-soft" /> Two exam paths, one purchase</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {c.tracks.map((t) => (
                  <div key={t.label} className="rounded-2xl bg-white/[.06] p-4 ring-1 ring-white/10">
                    <p className="font-extrabold">{t.label}</p>
                    <p className="mt-1 text-sm text-slate-300">{t.note}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="syllabus-title" className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="syllabus-title" className="text-xl font-black tracking-tight text-ink">Syllabus</h2>
              <p className="text-xs text-slate-600">{c.modules.length} modules · {lessons} lessons · each module ends in a graded test</p>
            </div>
            <ol className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              {c.modules.map((m, i) => {
                const isOpen = open === i;
                return (
                  <li key={m.title} className="border-b border-slate-100 last:border-0">
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)} className="flex w-full items-center gap-4 p-4 text-left hover:bg-field sm:p-5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink font-mono text-sm font-black text-brass-soft">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-extrabold text-ink">{m.title}</span>
                        <span className="block text-sm text-slate-600">{m.blurb}</span>
                        <span className="mt-1 block text-xs text-slate-500">
                          {m.minutes ? `${m.lessons.length} lessons · ${m.minutes} min video · ` : ""}{m.questions} questions
                        </span>
                      </span>
                      <ChevronDown aria-hidden className={`size-5 shrink-0 text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <ul className="space-y-1 px-4 pb-5 sm:pl-[4.75rem] sm:pr-6">
                        {m.lessons.map((l, j) => {
                          const free = i === 0 && j === 0;
                          const revision = m.minutes === 0 || /revision|final/i.test(l);
                          return (
                            <li key={l} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm odd:bg-field">
                              {revision ? <BookOpenText aria-hidden className="size-4 shrink-0 text-slate-500" /> : <PlayCircle aria-hidden className="size-4 shrink-0 text-slate-500" />}
                              <span className="min-w-0 flex-1">
                                <span className="block text-slate-800">{l}</span>
                                {!revision && (
                                  <span className="mt-1 flex flex-wrap gap-1 text-[11px] font-semibold text-slate-600">
                                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 ring-1 ring-slate-200"><PlayCircle aria-hidden className="size-3" /> Video</span>
                                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 ring-1 ring-slate-200"><FileText aria-hidden className="size-3" /> Revision sheet</span>
                                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 ring-1 ring-slate-200"><ListChecks aria-hidden className="size-3" /> Practice quiz</span>
                                  </span>
                                )}
                              </span>
                              {free && !owned ? (
                                <button type="button" onClick={() => setFreeLesson(true)} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200">Free</button>
                              ) : !owned ? (
                                <Lock aria-label="Included with the course" className="size-3.5 shrink-0 text-slate-400" />
                              ) : null}
                            </li>
                          );
                        })}
                        {m.minutes > 0 && (
                          <li className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink">
                            <Award aria-hidden className="size-4 shrink-0 text-brass" /> Module test · graded, 70% to pass
                          </li>
                        )}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="catalogue-title" className="flex flex-wrap items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-brass-soft"><BookOpenText aria-hidden className="size-6" /></span>
            <div className="min-w-0 flex-1">
              <h2 id="catalogue-title" className="font-black text-ink">Course catalogue</h2>
              <p className="text-sm text-slate-600">The whole course on two pages: what’s inside, all {c.modules.length} modules and the price. Easy to share with a friend.</p>
            </div>
            <Link href={`/learn/courses/${c.sku}/catalogue`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-extrabold text-ink hover:border-ink/40"><Download aria-hidden className="size-4" /> Download</Link>
          </section>

          <section aria-labelledby="faq-title" className="space-y-3">
            <h2 id="faq-title" className="text-xl font-black tracking-tight text-ink">Before you enrol</h2>
            <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white shadow-sm">
              {[
                ["How long do I keep access?", `${c.accessDays} days from the day you pay. Your progress is saved on your account.`],
                ["Can I try it first?", "Yes. The trailer and the whole first lesson are free: its video, revision sheet and practice quiz. No sign-in needed."],
                ...(c.tracks ? [["Do I pay separately for NDA and CDS?", "No. One purchase opens both exam paths, so switch whenever you like."]] : []),
                ["Is this a complete textbook course?", "It is a concept and revision course: short lessons on what the exams ask, then lots of practice. Use it alongside PYQ Drill and the full mocks."],
                ["How do I pay?", "UPI, card or net banking through Razorpay. The course opens as soon as the payment is confirmed."],
              ].map(([q, a]) => (
                <details key={q} className="group p-4 sm:p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-ink">{q}<ChevronDown aria-hidden className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Price card: sticky on desktop. */}
        <aside className="hidden lg:sticky lg:top-20 lg:block">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="bg-ink p-5 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">{owned ? "You’re enrolled" : "One-time payment"}</p>
              <p className="mt-1 text-4xl font-black">{rupees(c.pricePaise)}</p>
              <p className="text-sm text-slate-300">{c.accessDays} days of full access</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="[&>*]:bg-ink [&>*]:text-white [&>*:hover]:bg-ink-3">{cta}</div>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  [PlayCircle, `${c.stats.videos} short video lessons`],
                  [FileText, `${c.stats.readings} revision sheets and an ebook`],
                  [ListChecks, `${c.stats.mcqs} MCQs with explanations`],
                  [Award, "Graded module tests and a course final"],
                  [CalendarClock, "Resume on any device, where you left off"],
                  [Smartphone, "Built for phones first"],
                ].map(([I, t]) => {
                  const Icon = I as typeof Award;
                  return <li key={t as string} className="flex gap-2.5"><Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink" />{t as string}</li>;
                })}
              </ul>
              <p className="flex items-center gap-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500"><ShieldCheck aria-hidden className="size-3.5" /> Secure payment by Razorpay</p>
              {msg && <p role="status" className="text-sm text-amber-800">{msg}</p>}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile: price and enrol stay in reach above the tab bar. */}
      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          {owned ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700"><CheckCircle2 aria-hidden className="size-4" /> Enrolled</span>
          ) : (
            <span className="shrink-0"><strong className="block text-xl font-black leading-none text-ink">{rupees(c.pricePaise)}</strong><span className="text-[11px] text-slate-600">{c.accessDays} days</span></span>
          )}
          <div className="min-w-0 flex-1 [&>*]:min-h-11 [&>*]:bg-ink [&>*]:text-sm [&>*]:text-white">{cta}</div>
        </div>
      </div>
    </div>
  );
}
