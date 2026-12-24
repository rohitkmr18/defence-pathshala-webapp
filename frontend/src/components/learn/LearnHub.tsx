"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Globe2, GraduationCap, ListChecks, Newspaper, PlayCircle } from "lucide-react";
import { COURSES, COURSE_PRICE_PAISE, courseForId, nextSubject, rupees, type CatalogueCourse } from "@/lib/learn/catalogue";
import CourseArt from "./CourseArt";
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
}: {
  list: EnrolledCourse[];
  guest: boolean;
  onResume: (c: EnrolledCourse) => void;
}) {
  // Only catalogue courses: older pilot rows stay out of the learner's view.
  list = list.filter((c) => courseForId(c.id));
  const next = nextSubject();
  const owned = new Set(list.map((c) => courseForId(c.id)?.sku).filter(Boolean));
  return (
    <div className="space-y-8">
      <header className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 pb-7 pt-44 text-white shadow-md sm:px-8 sm:py-12 sm:pt-12">
        {/* Plain <img> with explicit sizing: renders the same in iPhone Safari as on desktop. */}
        <img src="/learn/learn-hero.jpg" alt="" aria-hidden width={1536} height={1024} className="absolute inset-0 -z-20 h-full w-full object-cover object-[78%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg, rgba(11,31,58,0) 0%, rgba(11,31,58,.35) 35%, rgba(11,31,58,.95) 72%)" }} />
        <div aria-hidden className="absolute inset-0 -z-10 hidden sm:block" style={{ background: "linear-gradient(90deg, rgba(11,31,58,.97) 0%, rgba(11,31,58,.85) 40%, rgba(11,31,58,.1) 75%)" }} />
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.22em] text-brass-soft">Defence Pathshala · Learn</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Learn the concept. Revise it. Prove it with exam questions.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Short video lessons, one-page revision sheets and graded practice after every lesson, built around what UPSC asks in NDA, CDS, CAPF and AFCAT.
        </p>
      </header>
      <SubjectRail />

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
                    <span className="mt-0.5 block text-xs text-slate-600">{c.done} of {c.total} activities done</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-ink px-3 py-2 text-xs font-extrabold text-white group-hover:bg-ink-3">{c.done ? "Resume" : "Start"} <ArrowRight aria-hidden className="size-3.5" /></span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="courses-title" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Premium courses</p>
            <h2 id="courses-title" className="text-xl font-black tracking-tight text-ink sm:text-2xl">Concept and revision courses</h2>
          </div>
          <p className="text-xs text-slate-600">Trailer and first lesson free · {rupees(COURSE_PRICE_PAISE)} each · 180 days</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {COURSES.map((c) => <CourseCard key={c.sku} course={c} owned={owned.has(c.sku)} />)}
          {next && <NextCourse id={next.id} title={next.title} />}
        </div>
      </section>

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

/** The subject being made now. It fills the grid as a real card and gives the learner something to do today. */
function NextCourse({ id, title }: { id: string; title: string }) {
  return (
    <article className="relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-7">
      <Globe2 aria-hidden size={260} absoluteStrokeWidth strokeWidth={1.25} className="absolute -right-16 -top-20 -z-10 text-brass-soft/35 sm:-right-10 sm:-top-10" />
      <p className="text-sm font-semibold text-brass-soft">In the making</p>
      <h3 className="mt-1 text-3xl font-black tracking-tight">{title} is coming next</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">The same format: watch, revise, practise, prove. Until then, {title} previous year questions are free to practise.</p>
      <Link href={`/pyqs/cds/${id}`} className="mt-5 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-xl bg-white/10 px-4 text-sm font-extrabold ring-1 ring-white/25 hover:bg-white/20">Practise {title} PYQs <ArrowRight aria-hidden className="size-4" /></Link>
    </article>
  );
}

function CourseCard({ course: c, owned }: { course: CatalogueCourse; owned: boolean }) {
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
        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            [PlayCircle, `${c.stats.videos}`, "video lessons"],
            [ListChecks, c.stats.mcqs, "practice MCQs"],
            [Clock, `${c.stats.modules}`, "modules"],
          ].map(([Icon, v, l]) => {
            const I = Icon as typeof Clock;
            return (
              <div key={l as string} className="rounded-xl bg-field p-2.5">
                <I aria-hidden className="mx-auto size-4 text-slate-500" />
                <dt className="sr-only">{l as string}</dt>
                <dd className="mt-1 font-black tabular-nums text-ink">{v as string}</dd>
                <p className="text-[11px] text-slate-600">{l as string}</p>
              </div>
            );
          })}
        </dl>
        <p className="text-sm leading-relaxed text-slate-700">{c.intro}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {owned ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700"><CheckCircle2 aria-hidden className="size-4" /> In your courses</span>
          ) : (
            <span><strong className="text-2xl font-black text-ink"><PriceTag paise={c.pricePaise} /></strong> <span className="whitespace-nowrap text-xs text-slate-600">{c.accessDays} days</span></span>
          )}
          <Link href={page} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white hover:bg-ink-3">View course <ArrowRight aria-hidden className="size-4" /></Link>
        </div>
      </div>
    </article>
  );
}
