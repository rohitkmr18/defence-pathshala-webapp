"use client";
import { useEffect, useState } from "react";
import PriceTag from "./PriceTag";
import Link from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Award, BookOpenText, CalendarClock, Check, ChevronDown, Eye, FileText,
  Lock, PlayCircle, ListChecks, ShieldCheck, Smartphone,
} from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import { trackLearningEvent } from "@/lib/learning-events";
import { COMBO, courseEntry, moduleTest, courseForId, sheetCount, sheetsLine, rupees, type CatalogueCourse } from "@/lib/learn/catalogue";
import { EXAMS_TEXT, courseFacts, courseFaqs, freePractice } from "@/lib/learn/course-facts";
import { accessUntil, buyCourse, checkoutMessage, owns, storePost, type StoreStatus } from "@/app/learn/courses/store-client";
import TrailerPlayer from "./TrailerPlayer";
import SubjectRail from "./SubjectRail";
import FreeLesson from "./FreeLesson";
import CatalogueViewer from "./CatalogueViewer";
import ComboOffer from "./ComboOffer";

const STEPS: { icon: typeof Award; title: string; note: string; once?: string }[] = [
  { icon: PlayCircle, title: "Watch", note: "A short lesson on one idea, with speed control and resume." },
  { icon: FileText, title: "Revise", note: "A revision sheet with the formulas, diagrams and traps to remember." },
  { icon: ListChecks, title: "Practise", note: "Exam-style MCQs right after the lesson, each with an explanation." },
  { icon: Award, title: "Prove", note: "A graded test closes every module, so you know where you stand.", once: "A graded test and a course final close the course, so you know where you stand." },
];

/** `signedOut`: the server saw no session, so the page opens with the sign-in button and the combo in place. */
export default function CourseLanding({ course: c, signedOut = false }: { course: CatalogueCourse; signedOut?: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<StoreStatus>();
  const [guest, setGuest] = useState(signedOut);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState<number>(0);
  const [freeLesson, setFreeLesson] = useState(true);
  const [mine, setMine] = useState<{ done: number; total: number }>();
  // Whether the learner has any course open. Unknown until the list loads, so the combo never flashes at an owner.
  const [hasCourse, setHasCourse] = useState<boolean>();
  const owned = !!mine || owns(status, c.sku);
  const until = accessUntil(status, c.sku);
  const showCombo = guest || (!!status && hasCourse === false && !COMBO.courses.some((sku) => owns(status, sku)));
  const next = `/learn/courses/${c.sku}`;

  useEffect(() => {
    trackLearningEvent("course_view", { sku: c.sku }, c.sku);
  }, [c.sku]);

  useEffect(() => {
    storePost<StoreStatus>("status")
      .then((s) => { setStatus(s); setGuest(false); })
      .catch((e: Error) => (e.message === "401" ? setGuest(true) : setStatus({ enabled: false, history: [] })));
    // Access can also come from a grant, not only a purchase.
    fetch("/api/learn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "list" }) })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: { id: string; done: number; total: number }[]) => {
        // The same path the player keeps: the one with most progress.
        setMine(list.filter((x) => c.courseIds.includes(x.id)).sort((a, b) => b.done - a.done)[0]);
        setHasCourse(list.some((x) => courseForId(x.id)));
      })
      .catch(() => {});
  }, [c.courseIds]);

  async function enrol() {
    if (busy) return;
    setBusy(true);
    setMsg("");
    trackLearningEvent("course_enrol_tap", { sku: c.sku, signed_in: true });
    try {
      if (await buyCourse(c.sku, `${c.title} course`, c.accessDays)) router.push(courseEntry(c.sku));
    } catch (e) {
      setMsg(checkoutMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const cta = guest ? (
    <Link href={authUrl("/auth/login", next)} onClick={() => trackLearningEvent("course_enrol_tap", { sku: c.sku, signed_in: false })} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass">Sign in to enrol · {rupees(c.pricePaise)}</Link>
  ) : (
    <button type="button" onClick={enrol} disabled={busy || !status?.enabled} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass disabled:cursor-not-allowed disabled:opacity-60">
      {busy ? "Opening checkout…" : status && !status.enabled ? "Enrolment opens soon" : `Enrol now · ${rupees(c.pricePaise)}`}
    </button>
  );

  return (
    <div className="-mx-4 -mt-4 pb-24 sm:mx-0 sm:mt-0 lg:pb-8">
      <div className="px-4 pb-4 pt-4 sm:px-0 sm:pt-0"><SubjectRail active={c.sku} /></div>
      {owned && (
        // A buyer comes back to study: progress and a way in, not the pitch.
        <section aria-labelledby="mine-title" className="relative isolate overflow-hidden bg-ink px-4 py-6 text-white sm:rounded-3xl sm:px-8 sm:py-8">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <Link href="/learn/courses" className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"><ArrowLeft aria-hidden className="size-3.5" /> All courses</Link>
          <h1 id="mine-title" className="mt-3 text-4xl font-black tracking-tight">{c.title}</h1>
          <p className="mt-2 text-sm text-slate-300">{mine ? `${mine.done} of ${mine.total} steps done` : "In your courses"}{until ? ` · open until ${until}` : ""}</p>
          {mine && mine.total > 0 && <div className="mt-3 h-2 max-w-xl overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-brass-soft" style={{ width: `${(mine.done / mine.total) * 100}%` }} /></div>}
          <div className="mt-5 max-w-sm"><Link href={courseEntry(c.sku)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass">{mine?.done ? "Carry on where I left off" : "Start lesson 1"} <ArrowRight aria-hidden className="size-4" /></Link></div>
        </section>
      )}
      {/* Hero: the trailer is the first thing a new learner sees. */}
      {!owned && <section id="trailer" className="relative isolate scroll-mt-20 overflow-hidden bg-ink text-white sm:rounded-3xl">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div className="grid gap-6 px-4 py-6 sm:px-8 sm:py-9 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          <div className="lg:order-last">
            <TrailerPlayer sku={c.sku} label={`${c.title}: what this course covers`} />
          </div>
          <div>
            <Link href="/learn/courses" className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white"><ArrowLeft aria-hidden className="size-3.5" /> All courses</Link>
            <h1 className="mt-3">
              <span className="block text-4xl font-black tracking-tight sm:text-5xl">{c.title} course</span>{" "}
              <span className="mt-1.5 block text-base font-semibold text-brass-soft sm:text-lg">for {EXAMS_TEXT}</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">{c.intro}</p>
            <dl className="mt-5 grid max-w-lg grid-cols-4 gap-2">
              {[
                [`${c.stats.videos}`, "video lessons"],
                [`${c.stats.minutes} min`, "of video"],
                [`${sheetCount(c)}`, "revision sheets"],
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
      </section>}

      {/* The catalogue sits right under the trailer: the second thing a buyer sees. */}
      {!owned && <div id="catalogue" className="mt-4 scroll-mt-20 px-4 sm:px-0"><CatalogueViewer course={c} /></div>}

      <div className={`mt-6 grid gap-6 px-4 sm:px-0 lg:items-start ${owned ? "" : "lg:grid-cols-[1fr_340px]"}`}>
        <div className="min-w-0 space-y-6">
          {freeLesson && !owned && (
            <section id="free-lesson" aria-label="Free first lesson" className="scroll-mt-20 rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
              <FreeLesson sku={c.sku} fallbackTitle={c.modules[0].lessons[0]} enrol={cta} onDetails={() => document.getElementById("syllabus-title")?.scrollIntoView({ behavior: "smooth" })} />
            </section>
          )}

          {showCombo && <ComboOffer status={status} guest={guest} returnTo={`${next}#combo`} />}

          {!owned && <section aria-labelledby="learn-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 id="learn-title" className="text-xl font-black tracking-tight text-ink">What you’ll be able to do</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {c.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5 text-sm leading-relaxed text-slate-700"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" strokeWidth={3} />{o}</li>
              ))}
            </ul>
          </section>}

          {!owned && <section aria-labelledby="how-title" className="space-y-3">
            <h2 id="how-title" className="text-xl font-black tracking-tight text-ink">How every lesson works</h2>
            {/* Phones: one card with a short row per step. Wider screens: the same card as four columns. */}
            <ol className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex items-center gap-3 px-4 py-2.5 sm:block sm:p-4">
                  <span className="flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-[10px] font-bold text-slate-500">0{i + 1}</span>
                    <s.icon aria-hidden className="size-5 text-ink" />
                  </span>
                  <p className="min-w-0 text-[13px] leading-snug text-slate-600 sm:mt-2 sm:text-xs sm:leading-relaxed">
                    <strong className="font-extrabold text-ink sm:mb-1 sm:block sm:text-base">{s.title}<span className="sm:hidden">:</span></strong>{" "}
                    {(c.oneTest && s.once) || s.note}
                  </p>
                </li>
              ))}
            </ol>
          </section>}

          <section aria-labelledby="syllabus-title" className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="syllabus-title" className="text-xl font-black tracking-tight text-ink">{owned ? "All lessons" : "Syllabus"}</h2>
              <p className="text-xs text-slate-600">{c.modules.length} modules · {c.stats.videos} video lessons · {c.oneTest ? "a graded test and a course final at the end" : "each module ends in a graded test"}</p>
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
                    {/* Closed modules stay in the HTML, so the full syllabus can be searched. */}
                    <ul hidden={!isOpen} className="space-y-1 px-4 pb-5 sm:pl-[4.75rem] sm:pr-6">
                      {m.lessons.map((l, j) => {
                        const free = i === 0 && j === 0;
                        const revision = m.minutes === 0 || /revision|final/i.test(l);
                        return (
                          <li key={l} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm odd:bg-field">
                            {revision ? <BookOpenText aria-hidden className="size-4 shrink-0 text-slate-500" /> : <PlayCircle aria-hidden className="size-4 shrink-0 text-slate-500" />}
                            {owned ? (
                              <Link href={courseEntry(c.sku, l)} className="flex min-w-0 flex-1 items-center justify-between gap-3 font-semibold text-ink hover:underline">{l} <ArrowRight aria-hidden className="size-4 shrink-0 text-blue-700" /></Link>
                            ) : (
                              <span className="min-w-0 flex-1 text-slate-800">{l}</span>
                            )}
                            {free && !owned ? (
                              <button type="button" onClick={() => setFreeLesson(true)} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200">Free</button>
                            ) : !owned ? (
                              <Lock aria-label="Included with the course" className="size-3.5 shrink-0 text-slate-400" />
                            ) : null}
                          </li>
                        );
                      })}
                      {m.minutes > 0 && !c.oneTest && (
                        <li className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink">
                          <Award aria-hidden className="size-4 shrink-0 text-brass" />
                          {owned ? (
                            <Link href={courseEntry(c.sku, moduleTest(i + 1))} className="flex min-w-0 flex-1 items-center justify-between gap-3 hover:underline">Module test · graded <ArrowRight aria-hidden className="size-4 shrink-0 text-blue-700" /></Link>
                          ) : "Module test · graded"}
                        </li>
                      )}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </section>

          {!owned && <section aria-labelledby="facts-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 id="facts-title" className="text-xl font-black tracking-tight text-ink">{c.title} course at a glance</h2>
            <dl className="mt-3 divide-y divide-slate-100 text-sm">
              {courseFacts(c).map(([k, v]) => <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 sm:grid-cols-[10rem_1fr]"><dt className="text-slate-600">{k}</dt><dd className="font-semibold text-ink">{v}</dd></div>)}
              <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 sm:grid-cols-[10rem_1fr]"><dt className="text-slate-600">Made by</dt><dd className="font-semibold text-ink"><Link href="/about" className="text-blue-700 underline underline-offset-4">Defence Pathshala</Link>, co-founded by Rohit Kumar (IIT Kanpur, AIR 163 in UPSC CAPF AC)</dd></div>
            </dl>
          </section>}

          {!owned && <section aria-labelledby="practice-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 id="practice-title" className="text-xl font-black tracking-tight text-ink">Free {c.title} practice</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">Previous year questions and a revision eBook, open to everyone.</p>
            <ul className="mt-2 flex flex-wrap gap-x-6">
              {freePractice(c).map((l) => <li key={l.href}><Link prefetch={false} href={l.href} className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline underline-offset-4 hover:text-blue-900">{l.label}</Link></li>)}
            </ul>
          </section>}

          {!owned && <section aria-labelledby="faq-title" className="space-y-3">
            <h2 id="faq-title" className="text-xl font-black tracking-tight text-ink">Before you enrol</h2>
            <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white shadow-sm">
              {courseFaqs(c).map(({ q, a }) => (
                <details key={q} className="group p-4 sm:p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-ink">{q}<ChevronDown aria-hidden className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </section>}
        </div>

        {/* Price card: sticky on desktop. */}
        {!owned && <aside className="hidden lg:sticky lg:top-20 lg:block">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="bg-ink p-5 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">One-time payment</p>
              <p className="mt-1 text-4xl font-black"><PriceTag paise={c.pricePaise} light /></p>
              <p className="text-sm text-slate-300">{c.accessDays} days of full access</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="[&>*]:bg-ink [&>*]:text-white [&>*:hover]:bg-ink-3">{cta}</div>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  [PlayCircle, `${c.stats.videos} short video lessons, ${c.stats.minutes} minutes in total`],
                  [FileText, sheetsLine(c)],
                  [ListChecks, `${c.stats.mcqs} MCQs with explanations`],
                  [Award, c.oneTest ? "A graded test and a course final" : "Graded module tests and a course final"],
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
        </aside>}
      </div>

      {/* Mobile: price and enrol stay in reach above the tab bar. */}
      {!owned && <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <span className="shrink-0"><strong className="block text-xl font-black leading-none text-ink"><PriceTag paise={c.pricePaise} compact /></strong><span className="text-[11px] text-slate-600">{c.accessDays} days</span></span>
          <div className="min-w-0 flex-1 [&>*]:min-h-11 [&>*]:bg-ink [&>*]:text-sm [&>*]:text-white">{cta}</div>
        </div>
      </div>}
    </div>
  );
}
