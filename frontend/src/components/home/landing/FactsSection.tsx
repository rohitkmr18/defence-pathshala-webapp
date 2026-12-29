import Link from "@/components/common/AppLink";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import type { HomeFacts } from "../homeFaqs";
import css from "./home.module.css";
import { Accent, Eyebrow, Heading, RING } from "./ui";

/** Each exam's own pages. The full names help a reader who has only met the short ones. */
const EXAMS = [
  { name: "CDS", full: "Combined Defence Services", links: [["/exams/cds", "Guide", "CDS exam guide"], ["/pyqs/cds", "PYQs", "CDS previous papers"], ["/mock-tests/cds", "Mocks", "CDS mock tests"]] },
  { name: "NDA", full: "National Defence Academy", links: [["/exams/nda", "Guide", "NDA exam guide"], ["/pyqs/nda", "PYQs", "NDA previous papers"], ["/mock-tests/nda", "Mocks", "NDA mock tests"]] },
  { name: "CAPF AC", full: "Assistant Commandant", links: [["/exams/capf", "Guide", "CAPF exam guide"], ["/pyqs/capf", "PYQs", "CAPF previous papers"], ["/mock/capf-p1", "Mock", "CAPF mock test"]] },
  { name: "AFCAT", full: "Air Force Common Admission Test", links: [["/exams/afcat", "Guide", "AFCAT exam guide"], ["/afcat/sample-questions", "Questions", "AFCAT sample questions"], ["/afcat", "Mocks", "AFCAT mock tests"]] },
];

const A = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className={`font-bold text-blue-700 underline decoration-blue-700/30 underline-offset-4 hover:decoration-current ${RING}`}>{children}</Link>;

/** The whole site in five plain answers, beside a door to each exam. Written to be quoted as it stands. */
export default function FactsSection({ facts, courses }: { facts: HomeFacts; courses: { base: string; price: string; combo: string } | null }) {
  const { total, pack, years } = facts;
  const range = (y?: [number, number]) => (y ? ` ${y[0]} to ${y[1]}` : "");
  const same = range(years.cds) === range(years.capf);
  const rows: [string, ReactNode][] = [
    ["What it is", <>Defence Pathshala is an online platform for defence exam preparation in India, with past papers, mock tests, <A href="/current-affairs">current affairs</A>, <A href="/library">eBooks</A>{courses && <> and <A href={`${courses.base}/learn/courses`}>science courses</A></>}.</>],
    ["Past papers", <>{total ? `${total.toLocaleString("en-IN")} previous year questions` : "Previous year questions"}, tagged by subject and topic. CDS{!same && range(years.cds)} and CAPF AC{range(years.capf)}{years.nda && <>, NDA{range(years.nda)}</>}.</>],
    ["What is free", <>Every past question and paper, the daily quiz and your first full mock. You can practise without an account.</>],
    ["What costs money", <>More full mocks take {FULL_MOCK_COINS} coins each{pack && <>, with packs from {pack}</>}.{courses && <> Science courses are {courses.price} each, or {courses.combo} for all three.</>}</>],
    ["Who built it", <>Rohit Kumar (IIT Kanpur, AIR 163 in UPSC CAPF AC) and Muskan Kaim. <A href="/about">Meet them</A></>],
  ];
  return (
    <section id="facts" aria-labelledby="facts-title" className="mt-12 lg:mt-24">
      <div className="max-w-3xl">
        <Eyebrow>Defence Pathshala in short</Eyebrow>
        <Heading id="facts-title">CDS, NDA, CAPF and AFCAT preparation, <Accent>in one place.</Accent></Heading>
      </div>
      <ul className={`${css.rim} mt-6 divide-y divide-white/10 rounded-3xl px-4 py-1 text-white sm:mt-10 sm:px-7 lg:grid lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-0 lg:py-8`}>
        {EXAMS.map((e) => (
          <li key={e.name} className="flex items-center justify-between gap-3 py-1.5 sm:py-3 lg:flex-col lg:items-stretch lg:gap-5 lg:px-6 lg:py-0">
            <div><h3 className="whitespace-nowrap font-black tracking-tight sm:text-xl lg:text-3xl">{e.name}</h3><p className="mt-0.5 text-[13px] font-medium text-slate-300 max-sm:hidden">{e.full}</p></div>
            <p className="flex shrink-0 gap-1.5 lg:flex-col lg:gap-2">{e.links.map(([href, short, label]) => <Link key={href} href={href} className={`${css.key} inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl px-3 text-[13px] font-bold sm:px-4 sm:text-sm lg:justify-between lg:px-4 ${RING} !outline-offset-0`}><span className="sm:hidden"><span className="sr-only">{e.name} </span>{short}</span><span className="max-sm:hidden">{label}</span><ArrowRight aria-hidden className="size-4 text-brass-soft max-lg:hidden" /></Link>)}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-3 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-5 shadow-[0_24px_60px_-30px_rgba(10,22,40,0.35)] sm:mt-5 sm:px-7 lg:grid lg:grid-cols-5 lg:divide-x lg:divide-y-0 lg:px-0 lg:py-7">
        {rows.map(([k, v]) => <div key={k} className="py-2.5 sm:py-4 lg:px-6 lg:py-0"><dt className="text-sm font-black text-ink">{k}</dt><dd className="mt-0.5 text-[14.5px] leading-snug text-slate-600 lg:mt-2 lg:leading-relaxed">{v}</dd></div>)}
      </dl>
    </section>
  );
}
