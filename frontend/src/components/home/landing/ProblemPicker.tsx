"use client";

import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "@/components/common/AppLink";
import { ArrowRight, BookmarkX, BookOpen, FlaskConical, LayoutDashboard, Newspaper, PenLine, Plus, Target, Timer, type LucideIcon } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { Accent, Badge, BAND, BTN_BRASS, Eyebrow, Heading, Lead, RING, Window, WRAP } from "./ui";
import css from "./home.module.css";

export interface PickerFacts {
  total: number | null;
  books: { count: number; covers: string[] };
  paper2: { total: number; firstYear: number; topics: string[] };
  courses: { base: string; price: string } | null;
}
interface Problem { Icon: LucideIcon; id: string; say: string; name: string; tag: string; why: string; href: string; cta: string; view: ReactNode }

const NOTE = "mt-3 text-sm text-slate-300";
const chip = "rounded-lg px-2.5 py-1 text-sm font-semibold";

/** Small pictures of each tool. Anything that is not real data says "Example". */
function VaultView() {
  return <>
    <ul className="grid gap-2">
      {[["Vitamins", "Biology", "Try again"], ["Monsoon", "Geography", "Try again"], ["Fundamental Rights", "Polity", "Fixed"]].map(([t, s, st]) => (
        <li key={t} className={`${css.pane} flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 `}><span><span className="block font-semibold leading-tight">{t}</span><span className="text-sm text-slate-300">{s}</span></span><span className={`${chip} ${st === "Fixed" ? "bg-white/10 text-slate-300" : "bg-brass-soft text-ink"}`}>{st}</span></li>
      ))}
    </ul>
    <p className={NOTE}>Example</p>
  </>;
}
const DAYS = [3, 5, 0, 6, 8, 4, 0, 7, 9, 6, 5, 7, 8, 10];
function DashboardView() {
  return <>
    <dl className="grid grid-cols-3 gap-2">
      {[["Accuracy", "68%"], ["Streak", "9 days"], ["Answered", "412"]].map(([k, v]) => <div key={k} className={`${css.pane} rounded-xl px-3 py-2.5`}><dt className="text-sm text-slate-300">{k}</dt><dd className="mt-0.5 text-xl font-black tracking-tight">{v}</dd></div>)}
    </dl>
    <div className="mt-4 flex h-14 items-end gap-1.5 lg:h-20">{DAYS.map((n, i) => <span key={i} className={`flex-1 rounded-sm ${n ? "bg-brass-soft" : "bg-white/15"}`} style={{ height: `${n ? 20 + n * 8 : 8}%` }} />)}</div>
    <p className="mt-4 font-semibold">Next: revise Parliament, your weakest topic.</p>
    <p className={NOTE}>Example</p>
  </>;
}
function MockView() {
  return <>
    <div className="flex items-end justify-between"><p className="text-[2.6rem] font-black leading-none tracking-tight tabular-nums">01:12:45</p><p className="text-sm text-slate-300">74 of 120 done</p></div>
    <div className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">{Array.from({ length: 120 }, (_, i) => <span key={i} className={`aspect-square rounded-[3px] ${i > 82 ? "bg-white/12" : [7, 19, 26, 38, 44, 57, 63, 71, 80].includes(i) ? "shadow-[inset_0_0_0_1.5px_var(--color-brass-soft)]" : "bg-brass-soft"}`} />)}</div>
    <p className={NOTE}>Example</p>
  </>;
}
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
function ArchiveView() {
  return (
    <div className="grid grid-cols-[4.6rem_repeat(7,minmax(0,1fr))] items-center gap-1.5">
      <span />{YEARS.map((y) => <span key={y} className="text-center text-sm tabular-nums text-slate-300">’{y % 100}</span>)}
      {[["CDS", 2020], ["CAPF AC", 2020], ["NDA", 2024]].map(([exam, from]) => [
        <span key={exam} className="font-semibold">{exam}</span>,
        ...YEARS.map((y) => <span key={`${exam}${y}`} className={`h-11 rounded-lg lg:h-12 ${y >= Number(from) ? "bg-brass-soft" : "bg-white/8"}`} />),
      ])}
    </div>
  );
}
function NewsView() {
  return <>
    <div className="grid grid-cols-7 gap-1.5">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <div key={i} className={`rounded-xl py-3 text-center font-semibold lg:py-5 ${i < 5 ? "bg-brass-soft text-ink" : `${css.pane} text-slate-300`}`}>{d}</div>)}</div>
    <ul className="mt-4 grid gap-2">{[["Today’s brief", "Read"], ["Today’s quiz", "4 of 5"]].map(([a, b]) => <li key={a} className={`${css.pane} flex justify-between rounded-xl px-4 py-3 font-semibold`}><span>{a}</span><span className="text-brass-soft">{b}</span></li>)}</ul>
    <p className={NOTE}>Example</p>
  </>;
}
/* eslint-disable @next/next/no-img-element -- small static renders and covers */
const CourseView = () => <div className="grid min-h-52 flex-1 grid-cols-3 gap-2 lg:gap-3">{["physics", "chemistry", "biology"].map((s) => <div key={s} className="relative overflow-hidden rounded-xl"><img src={`/home/${s}.webp`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent px-3 pb-2.5 pt-8 text-sm font-semibold capitalize sm:text-base">{s}</span></div>)}</div>;
const BooksView = ({ covers }: { covers: string[] }) => <div className="flex justify-center pb-4">{covers.map((src, i) => <img key={src} src={src} alt="" loading="lazy" width={150} height={212} className="-mx-2.5 h-fit w-[6.6rem] rounded-md shadow-[0_18px_30px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/15 sm:w-32 " style={{ transform: `translateY(${[14, 2, 10][i]}px) rotate(${[-7, 0, 7][i]}deg)`, zIndex: i === 1 ? 2 : 1 }} />)}</div>;
/* eslint-enable @next/next/no-img-element */
const TopicsView = ({ topics }: { topics: string[] }) => <ul className="grid gap-2">{topics.map((t) => <li key={t} className={`${css.pane} rounded-xl px-4 py-3 font-medium leading-snug `}>{t}</li>)}</ul>;

function problems(f: PickerFacts): Problem[] {
  return [
    { Icon: BookmarkX, id: "vault", say: "I keep repeating the same mistakes.", name: "Mistakes Vault", tag: "Free", why: "Every question you get wrong is saved by subject. Do it again until it stops costing you marks.", href: "/dashboard/mistakes", cta: "Open your vault", view: <VaultView /> },
    { Icon: LayoutDashboard, id: "dashboard", say: "I can’t tell if I’m improving.", name: "Your dashboard", tag: "Free", why: "Your accuracy, score trend, daily streak and weakest topics, with one clear thing to do next.", href: "/dashboard", cta: "Start your record", view: <DashboardView /> },
    { Icon: Timer, id: "mocks", say: "I run out of time in the exam.", name: "Full mocks and sectional tests", tag: "First mock free", why: "Sit the full paper on the real clock, or 25 and 50 question tests on one weak subject.", href: "/mock-tests", cta: "See the mocks", view: <MockView /> },
    { Icon: Target, id: "practice", say: "I’ve read it, but I can’t solve it.", name: "Past questions and full papers", tag: "Free", why: `${f.total ? `${f.total.toLocaleString("en-IN")} real` : "Real"} questions sorted by subject and topic, with explanations. Full past papers too.`, href: "/dashboard/practice", cta: "Pick a topic", view: <ArchiveView /> },
    { Icon: Newspaper, id: "news", say: "There’s too much news to follow.", name: "Daily current affairs and quiz", tag: "Free daily", why: "Only the stories your exam can use, then a short quiz to check what stayed with you.", href: "/current-affairs", cta: "Read today’s brief", view: <NewsView /> },
    ...(f.courses ? [{ Icon: FlaskConical, id: "science", say: "My Science is weak.", name: "Physics, Chemistry and Biology courses", tag: `${f.courses.price} each`, why: "Short animated lessons that start from zero, with a revision sheet and questions after each one.", href: `${f.courses.base}/learn/courses`, cta: "See the courses", view: <CourseView /> }] : []),
    { Icon: BookOpen, id: "books", say: "I need short notes to revise from.", name: "eBook library", tag: "Free", why: `${f.books.count} books on what the exam asks, with practice questions and an instant scorecard.`, href: "/library", cta: "Browse the library", view: <BooksView covers={f.books.covers} /> },
    { Icon: PenLine, id: "paper2", say: "I don’t know what to write in Paper II.", name: "CAPF Paper II topics", tag: "Free", why: `All ${f.paper2.total} essay and argument topics UPSC has set since ${f.paper2.firstYear}, sorted by theme.`, href: "/dashboard/capf-paper-2", cta: "See the topics", view: <TopicsView topics={f.paper2.topics} /> },
  ];
}

/** Every tool on the site, listed by the problem it solves. One is open at a time; on a desktop it stays beside the list. */
export default function ProblemPicker(facts: PickerFacts) {
  const list = problems(facts);
  // Nothing is open on a phone until a row is tapped. A desktop shows the first tool beside the list.
  const [open, setOpen] = useState<string | null>(null);
  // On a phone the panel above folds away, so hold the tapped row where the finger is.
  function pick(id: string, row: HTMLElement) {
    const before = row.getBoundingClientRect().top;
    flushSync(() => setOpen(open === id ? null : id));
    window.scrollBy({ top: row.getBoundingClientRect().top - before, behavior: "instant" });
  }
  return (
    <section id="tools" aria-labelledby="tools-title" className={`relative scroll-mt-14 sm:scroll-mt-16 bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Eyebrow>Find your leak</Eyebrow>
        <Heading id="tools-title">What’s costing <Accent>you marks?</Accent></Heading>
        <Lead className="text-slate-600">Pick yours. There’s a tool here for each one, and most are free.</Lead>
        <div className="mt-7 grid gap-2 sm:max-lg:grid-cols-2 lg:mt-12 lg:grid-cols-[1fr_1fr_26rem] lg:grid-rows-[repeat(4,minmax(8.4rem,1fr))] lg:gap-4">
          {list.map((p) => {
            const on = p.id === open, first = open === null && p === list[0];
            return (
              <div key={p.id} className="lg:contents">
                <h3 className="lg:h-full">
                  <button type="button" aria-expanded={on} aria-controls={`tool-${p.id}`} onClick={(e) => { pick(p.id, e.currentTarget); trackLearningEvent("landing_cta_click", { section: "tools", cta: `open_${p.id}` }); }}
                    className={`relative flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border bg-white p-3.5 text-left shadow-sm transition lg:h-full lg:flex-col lg:items-start lg:justify-between lg:p-4 ${RING} ${on ? "border-blue-600 ring-1 ring-blue-600" : first ? "border-slate-200 lg:border-blue-600 lg:ring-1 lg:ring-blue-600" : "border-slate-200 hover:border-blue-300 hover:shadow-md"}`}>
                    <span className="flex shrink-0 items-center justify-between lg:w-full"><Badge className="size-10"><p.Icon className="size-5" /></Badge><span className={`hidden rounded-full px-2.5 py-1 text-xs font-bold lg:block ${on ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700"}`}>{p.tag}</span></span>
                    <span className="min-w-0 flex-1 lg:flex-none"><span className="block font-extrabold leading-snug tracking-tight">{p.say}</span><span className="mt-0.5 block text-[13px] font-medium leading-snug text-slate-600">{p.name}<span className="lg:hidden"> · <span className="font-bold text-blue-700">{p.tag}</span></span></span></span>
                    <Plus aria-hidden className={`size-5 shrink-0 text-slate-500 transition-transform lg:hidden ${on ? "rotate-45" : ""}`} />
                  </button>
                </h3>
                <div id={`tool-${p.id}`} role="region" aria-label={p.name} hidden={!on && !first} className={`${on ? "" : "max-lg:hidden"} px-2 pb-4 pt-5 lg:col-start-3 lg:row-span-full lg:row-start-1 lg:p-0 lg:pl-2`}>
                  <Window title={p.name} className="h-full">
                    <div className="relative flex flex-1 flex-col p-5 sm:p-7">
                      <div aria-hidden className="flex min-h-52 flex-col justify-center lg:flex-1">{p.view}</div>
                      <p className="mt-5 text-pretty leading-relaxed text-slate-200">{p.why}</p>
                      <Link href={p.href} onClick={() => trackLearningEvent("landing_cta_click", { section: "tools", cta: p.id })} className={`${BTN_BRASS} mt-5 w-full`}>{p.cta}<ArrowRight aria-hidden className="size-4" /></Link>
                    </div>
                  </Window>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
