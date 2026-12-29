"use client";
import Link from "@/components/common/AppLink";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Clock, FileText, GraduationCap, Layers, ListChecks, Newspaper, PlayCircle } from "lucide-react";
import { COMBO, COURSES, COURSE_PRICE_PAISE, courseForId, nextSubject, rupees, sheetCount, type CatalogueCourse } from "@/lib/learn/catalogue";
import { HUB_TITLE } from "@/lib/learn/course-facts";
import { accessUntil, owns, storePost, type StoreStatus } from "@/app/learn/courses/store-client";
import ComboOffer from "./ComboOffer";
import CourseArt from "./CourseArt";
import NextCourseCard from "./NextCourseCard";
import PriceTag from "./PriceTag";
import SubjectRail from "./SubjectRail";

export type EnrolledCourse = { id: string; title: string; done: number; total: number; resume: string };

export const pct = (done: number, total: number) =>
  total === 0 ? 0 : done === total ? 100 : Math.min(99, Math.round((done * 100) / total));

/** One Learn home: what you're studying, premium courses, then the free reading shelf. */
export default function LearnHub({
  list,
  guest,
  onResume,
  children,
}: {
  list: EnrolledCourse[];
  guest: boolean;
  onResume: (c: EnrolledCourse) => void;
  children?: ReactNode;
}) {
  // Only catalogue courses: older pilot rows stay out of the learner's view.
  list = list.filter((c) => courseForId(c.id));
  const next = nextSubject();
  const owned = new Set(list.map((c) => courseForId(c.id)?.sku).filter(Boolean));
  const [status, setStatus] = useState<StoreStatus>();
  const canCombo = owned.size === 0 && !COMBO.courses.some((sku) => owns(status, sku));
  useEffect(() => {
    if (guest) return;
    storePost<StoreStatus>("status").then(setStatus).catch(() => setStatus({ enabled: false, history: [] }));
  }, [guest]);
  return (
    <div className="space-y-8">
      {/* Learners with a course come here to study: their course first, no shop front. */}
      {list.length > 0 && <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">Your courses</h1>}
      {list.length === 0 && <header className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 pb-7 pt-44 text-white shadow-md sm:px-8 sm:py-12 sm:pt-12">
        {/* Plain <img> with explicit sizing: renders the same in iPhone Safari as on desktop. */}
        <img src="/learn/learn-hero.jpg" alt="" aria-hidden width={1536} height={1024} className="absolute inset-0 -z-20 h-full w-full object-cover object-[78%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, rgba(11,31,58,0) 0%, rgba(11,31,58,.35) 35%, rgba(11,31,58,.95) 72%)" }} />
        <div aria-hidden className="absolute inset-0 -z-10 hidden sm:block" style={{ background: "linear-gradient(90deg, rgba(11,31,58,.97) 0%, rgba(11,31,58,.85) 40%, rgba(11,31,58,.1) 75%)" }} />
        <h1 className="max-w-2xl">
          <span className="block text-sm font-bold text-brass-soft">{HUB_TITLE}</span>{" "}
          <span className="mt-2 block text-3xl font-black tracking-tight sm:text-4xl">Learn the concept. Revise it. Prove it with exam questions.</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Short video lessons, concise revision sheets and graded practice after every lesson, built around what NDA, CDS, CAPF and AFCAT ask.
        </p>
      </header>}
      {list.length === 0 && <SubjectRail />}

      {list.length > 0 && (
        <section aria-labelledby="continue-title" className="space-y-3">
          <h2 id="continue-title" className="flex items-center gap-2 text-lg font-black text-ink"><PlayCircle aria-hidden className="size-5" /> Continue learning</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {list.map((c) => {
              const p = pct(c.done, c.total);
              return (
                <button key={c.id} type="button" onClick={() => onResume(c)} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-ink/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-blue-700">
                  <span className="relative grid size-14 shrink-0 place-items-center">
                    <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="#c9a227" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(p / 100) * 97.4} 97.4`} />
                    </svg>
                    <span className="text-xs font-black tabular-nums text-ink">{p}%</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-extrabold text-ink">{c.title}</span>
                    <span className="mt-0.5 block text-xs text-slate-600">{c.done} of {c.total} steps done</span>
                    {accessUntil(status, courseForId(c.id)?.sku ?? "") && <span className="block text-xs text-slate-600">Open until {accessUntil(status, courseForId(c.id)?.sku ?? "")}</span>}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-ink px-3 py-2 text-xs font-extrabold text-white group-hover:bg-ink-3">{c.done ? "Resume" : "Start"} <ArrowRight aria-hidden className="size-3.5" /></span>
                </button>
              );
            })}
          </div>
        </section>
      )}
      {list.length > 0 && <SubjectRail />}

      <section aria-labelledby="courses-title" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Premium courses</p>
            <h2 id="courses-title" className="text-xl font-black tracking-tight text-ink sm:text-2xl">Concept and revision courses</h2>
          </div>
          <p className="text-xs text-slate-600">Trailer and first lesson free · {rupees(COURSE_PRICE_PAISE)} each · 180 days</p>
        </div>
        {canCombo && (guest || status) && <ComboOffer status={status} guest={guest} returnTo="/learn/courses#combo" />}
        <div className="grid gap-4 md:grid-cols-2">
          {COURSES.map((c) => <CourseCard key={c.sku} course={c} mine={list.find((x) => courseForId(x.id)?.sku === c.sku)} onResume={onResume} />)}
          {next && <NextCourseCard id={next.id} title={next.title} />}
        </div>
      </section>

      {children}

      <section aria-labelledby="free-title" className="space-y-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Free for every learner</p>
          <h2 id="free-title" className="text-xl font-black tracking-tight text-ink">Daily reading</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/current-affairs", icon: Newspaper, title: "Daily current affairs", note: "Defence and GK stories with MCQs, every morning." },
            { href: "/library", icon: BookOpen, title: "Free library", note: "Decoded ebooks with interactive PYQ quizzes." },
            { href: "/learn", icon: GraduationCap, title: "Exam guides", note: "Eligibility, patterns and strategy articles." },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-ink/30 hover:shadow-md">
              <x.icon aria-hidden className="size-5 text-ink" />
              <p className="mt-2 font-extrabold text-ink">{x.title}</p>
              <p className="mt-0.5 text-sm text-slate-600">{x.note}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-blue-700">Open <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
      {guest && <p className="text-center text-sm text-slate-600">Already bought a course? <Link className="font-bold text-blue-700 underline" href="/auth/login?next=%2Flearn%2Fcourses">Sign in</Link> to see it here.</p>}
    </div>
  );
}

function CourseCard({ course: c, mine, onResume }: { course: CatalogueCourse; mine?: EnrolledCourse; onResume: (c: EnrolledCourse) => void }) {
  const page = `/learn/courses/${c.sku}`;
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      {/* Fixed height, not an aspect ratio: the art always has a box to fill, on every browser. */}
      <div className="relative h-56 bg-ink sm:h-60">
        <CourseArt course={c} className="absolute inset-0" showLoop={false} />
        <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
          <div className="flex flex-wrap gap-1.5">
            {c.exams.map((e) => <span key={e} className="rounded-full bg-white/12 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ring-1 ring-white/20">{e}</span>)}
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight"><Link href={page} className="focus-visible:outline-2 focus-visible:outline-white">{c.title}</Link></h3>
            <p className="text-sm text-slate-200">{c.tagline}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href={`${page}#trailer`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-sm font-extrabold text-ink shadow hover:bg-brass-soft"><PlayCircle aria-hidden className="size-4" /> Watch trailer</Link>
              <Link href={`${page}#catalogue`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-extrabold capitalize text-white ring-1 ring-white/30 hover:bg-white/20 sm:normal-case"><BookOpen aria-hidden className="size-4" /> <span><span className="max-sm:sr-only">Course </span>catalogue</span></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <dl className="grid grid-cols-4 gap-1.5 text-center sm:gap-2">
          {[
            [Layers, `${c.stats.modules}`, "modules"],
            [Clock, `${c.stats.minutes} min`, "total video"],
            [FileText, `${sheetCount(c)}`, "revision sheets"],
            [ListChecks, c.stats.mcqs, "practice MCQs"],
          ].map(([Icon, v, l]) => {
            const I = Icon as typeof Clock;
            return (
              <div key={l as string} className="rounded-xl bg-field px-1 py-2.5">
                <I aria-hidden className="mx-auto size-4 text-slate-500" />
                <dt className="sr-only">{l as string}</dt>
                <dd className="mt-1 whitespace-nowrap text-[15px] font-black tabular-nums sm:text-base text-ink">{v as string}</dd>
                <p className="text-[11px] leading-tight text-slate-600">{l as string}</p>
              </div>
            );
          })}
        </dl>
        <p className="text-sm leading-relaxed text-slate-700">{c.intro}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {mine ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700"><CheckCircle2 aria-hidden className="size-4" /> In your courses</span>
          ) : (
            <span><strong className="text-2xl font-black text-ink"><PriceTag paise={c.pricePaise} /></strong> <span className="whitespace-nowrap text-xs text-slate-600">{c.accessDays} days</span></span>
          )}
          {mine ? (
            <button type="button" onClick={() => onResume(mine)} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white hover:bg-ink-3">{mine.done ? "Resume" : "Start lesson 1"} <ArrowRight aria-hidden className="size-4" /></button>
          ) : (
            <Link href={page} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white hover:bg-ink-3">View course <ArrowRight aria-hidden className="size-4" /></Link>
          )}
        </div>
      </div>
    </article>
  );
}
