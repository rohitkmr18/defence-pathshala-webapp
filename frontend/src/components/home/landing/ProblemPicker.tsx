"use client";

import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { Plus } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { BTN_BLUE, BAND, Heading, Lead, RING, WRAP } from "./ui";
import css from "./home.module.css";

export interface PickerFacts {
  total: number | null;
  books: { count: number; covers: string[] };
  paper2: { total: number; firstYear: number; topics: string[] };
  courses: { base: string; price: string } | null;
}
interface Problem { id: string; say: string; name: string; tag: string; why: string; href: string; cta: string; view: ReactNode }

const NOTE = "mt-3 text-sm text-slate-300";
const chip = "rounded-lg px-2.5 py-1 text-sm font-semibold";

/** Small pictures of each tool. Anything that is not real data says "Example". */
function VaultView() {
  return <>
    <ul className="grid gap-2">
      {[["Vitamins", "Biology", "Try again"], ["Monsoon", "Geography", "Try again"], ["Fundamental Rights", "Polity", "Fixed"]].map(([t, s, st]) => (
        <li key={t} className={`${css.pane} flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 lg:px-6 lg:py-5`}><span><span className="block font-semibold leading-tight lg:text-xl">{t}</span><span className="text-sm text-slate-300">{s}</span></span><span className={`${chip} ${st === "Fixed" ? "bg-white/10 text-slate-300" : "bg-brass-soft text-ink"}`}>{st}</span></li>
      ))}
    </ul>
    <p className={NOTE}>Example</p>
  </>;
}
const DAYS = [3, 5, 0, 6, 8, 4, 0, 7, 9, 6, 5, 7, 8, 10];
function DashboardView() {
  return <>
    <dl className="grid grid-cols-3 gap-2">
      {[["Accuracy", "68%"], ["Streak", "9 days"], ["Answered", "412"]].map(([k, v]) => <div key={k} className={`${css.pane} rounded-xl px-3 py-2.5`}><dt className="text-sm text-slate-300">{k}</dt><dd className="mt-0.5 text-xl font-semibold tracking-[-0.03em]">{v}</dd></div>)}
    </dl>
    <div className="mt-4 flex h-14 items-end gap-1.5 lg:h-28">{DAYS.map((n, i) => <span key={i} className={`flex-1 rounded-sm ${n ? "bg-brass-soft" : "bg-white/15"}`} style={{ height: `${n ? 20 + n * 8 : 8}%` }} />)}</div>
    <p className="mt-4 font-semibold">Next: revise Parliament, your weakest topic.</p>
    <p className={NOTE}>Example</p>
  </>;
}
function MockView() {
  return <>
    <div className="flex items-end justify-between"><p className="text-[2.6rem] font-semibold leading-none tracking-[-0.05em] tabular-nums">01:12:45</p><p className="text-sm text-slate-300">74 of 120 done</p></div>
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
        ...YEARS.map((y) => <span key={`${exam}${y}`} className={`h-11 rounded-lg lg:h-16 ${y >= Number(from) ? "bg-brass-soft" : "bg-white/8"}`} />),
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
const BooksView = ({ covers }: { covers: string[] }) => <div className="flex justify-center pb-4">{covers.map((src, i) => <img key={src} src={src} alt="" loading="lazy" width={150} height={212} className="-mx-2.5 h-fit w-[6.6rem] rounded-md shadow-[0_18px_30px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/15 sm:w-32 lg:w-40" style={{ transform: `translateY(${[14, 2, 10][i]}px) rotate(${[-7, 0, 7][i]}deg)`, zIndex: i === 1 ? 2 : 1 }} />)}</div>;
/* eslint-enable @next/next/no-img-element */
const TopicsView = ({ topics }: { topics: string[] }) => <ul className="grid gap-2">{topics.map((t) => <li key={t} className={`${css.pane} rounded-xl px-4 py-3 font-medium leading-snug lg:px-6 lg:py-5 lg:text-lg`}>{t}</li>)}</ul>;

function problems(f: PickerFacts): Problem[] {
  return [
    { id: "vault", say: "I keep repeating the same mistakes.", name: "Mistakes Vault", tag: "Free", why: "Every question you get wrong is saved by subject. Do it again until it stops costing you marks.", href: "/dashboard/mistakes", cta: "Open your vault", view: <VaultView /> },
    { id: "dashboard", say: "I can’t tell if I’m improving.", name: "Your dashboard", tag: "Free", why: "Your accuracy, score trend, daily streak and weakest topics, with one clear thing to do next.", href: "/dashboard", cta: "Start your record", view: <DashboardView /> },
    { id: "mocks", say: "I run out of time in the exam.", name: "Full mocks and sectional tests", tag: "First mock free", why: "Sit the full paper on the real clock, or 25 and 50 question tests on one weak subject.", href: "/mock-tests", cta: "See the mocks", view: <MockView /> },
    { id: "practice", say: "I’ve read it, but I can’t solve it.", name: "Past questions and full papers", tag: "Free", why: `${f.total ? `${f.total.toLocaleString("en-IN")} real` : "Real"} questions sorted by subject and topic, with explanations. Full past papers too.`, href: "/dashboard/practice", cta: "Pick a topic", view: <ArchiveView /> },
    { id: "news", say: "There’s too much news to follow.", name: "Daily current affairs and quiz", tag: "Free daily", why: "Only the stories your exam can use, then a short quiz to check what stayed with you.", href: "/current-affairs", cta: "Read today’s brief", view: <NewsView /> },
    ...(f.courses ? [{ id: "science", say: "My Science is weak.", name: "Physics, Chemistry and Biology courses", tag: `${f.courses.price} each`, why: "Short animated lessons that start from zero, with a revision sheet and questions after each one.", href: `${f.courses.base}/learn/courses`, cta: "See the courses", view: <CourseView /> }] : []),
    { id: "books", say: "I need short notes to revise from.", name: "eBook library", tag: "Free", why: `${f.books.count} books on what the exam asks, with practice questions and an instant scorecard.`, href: "/library", cta: "Browse the library", view: <BooksView covers={f.books.covers} /> },
    { id: "paper2", say: "I don’t know what to write in Paper II.", name: "CAPF Paper II topics", tag: "Free", why: `All ${f.paper2.total} essay and argument topics UPSC has set since ${f.paper2.firstYear}, sorted by theme.`, href: "/dashboard/capf-paper-2", cta: "See the topics", view: <TopicsView topics={f.paper2.topics} /> },
  ];
}

/** Every tool on the site, listed by the problem it solves. One is open at a time; on a desktop it stays beside the list. */
export default function ProblemPicker(facts: PickerFacts) {
  const list = problems(facts);
  const [open, setOpen] = useState(list[0].id);
  // On a phone the panel above folds away, so hold the tapped row where the finger is.
  function pick(id: string, row: HTMLElement) {
    const before = row.getBoundingClientRect().top;
    flushSync(() => setOpen(id));
    window.scrollBy({ top: row.getBoundingClientRect().top - before, behavior: "instant" });
  }
  return (
    <section id="tools" aria-labelledby="tools-title" className={`scroll-mt-16 bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="tools-title">What’s costing you marks?</Heading>
        <Lead className="mt-4 text-ink/80">Pick yours. There’s a tool here for each one, and most are free.</Lead>
        <div className="mt-9 lg:mt-14 lg:grid lg:grid-cols-[1fr_27rem] lg:grid-rows-[repeat(8,minmax(5.6rem,1fr))] lg:gap-x-12 xl:grid-cols-[1fr_36.25rem] xl:gap-x-20">
          {list.map((p) => {
            const on = p.id === open;
            return (
              <div key={p.id} className="border-t border-ink/15 last:border-b lg:contents">
                <h3 className="relative lg:col-start-1 lg:border-t lg:border-ink/15">{on && <span aria-hidden className="absolute inset-x-0 -top-px hidden h-[3px] bg-brass lg:block" />}
                  <button type="button" aria-expanded={on} aria-controls={`tool-${p.id}`} onClick={(e) => { pick(p.id, e.currentTarget); trackLearningEvent("landing_cta_click", { section: "tools", cta: `open_${p.id}` }); }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors lg:h-full ${RING} ${on ? "" : "lg:text-ink/70 lg:hover:text-ink"}`}>
                    <span className="min-w-0"><span className="block text-[1.2rem] font-[560] leading-tight tracking-[-0.03em] sm:text-[1.65rem]">{p.say}</span><span className="mt-1 block text-[15px] font-normal text-ink/75 sm:text-base">{p.name}</span></span>
                    <span className="flex shrink-0 items-center gap-3"><span className={`whitespace-nowrap text-[15px] font-semibold ${on ? "text-blue-700" : "text-ink/75"}`}>{p.tag}</span><Plus aria-hidden className={`size-5 transition-transform lg:hidden ${on ? "rotate-45" : ""}`} /></span>
                  </button>
                </h3>
                <div id={`tool-${p.id}`} role="region" aria-label={p.name} hidden={!on} className="pb-5 lg:col-start-2 lg:row-span-full lg:row-start-1 lg:pb-0">
                  <div className={`${css.tool} flex h-full flex-col rounded-3xl p-5 text-white sm:p-8 lg:p-12`}>
                    <div aria-hidden className="flex min-h-52 flex-col justify-center lg:min-h-72 lg:flex-1">{p.view}</div>
                    <p className="mt-4 text-pretty text-[17px] leading-snug sm:text-xl sm:leading-snug lg:mt-8">{p.why}</p>
                    <Link href={p.href} onClick={() => trackLearningEvent("landing_cta_click", { section: "tools", cta: p.id })} className={`${BTN_BLUE} mt-5 self-start max-sm:w-full`}>{p.cta}</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
