"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight } from "lucide-react";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLabel, questionsHref, rememberIntent } from "./landingExam";
import { pickExam, usePickedExam } from "./pickedExam";
import css from "./home.module.css";
import { Accent, BAND, BTN_INK, Eyebrow, ExamTabs, Heading, Lead, LINK, MONO, WRAP } from "./ui";

const COUNT = ["", "One", "Two", "Three", "Four", "All five"];

/** One exam's questions, subject by year. A lone peak is ringed. */
function YearTable({ data, hidden }: { data: HeatmapData; hidden: boolean }) {
  const lone = data.subjects.flatMap((s) => s.counts).filter((v) => v === data.max).length === 1;
  return (
    <table hidden={hidden} className="mt-4 w-full table-fixed border-separate sm:mt-5" style={{ borderSpacing: 3 }}>
      <caption className="sr-only">{data.label} previous year questions by subject and year</caption>
      <thead><tr>
        <th scope="col" className="w-[5.6rem] sm:w-[8.5rem]"><span className="sr-only">Subject</span></th>
        {data.years.map((y) => <th key={y} scope="col" className="pb-1 text-center font-mono text-[11px] font-semibold text-slate-500">{`’${String(y).slice(2)}`}</th>)}
      </tr></thead>
      <tbody>
        {data.subjects.map((s) => (
          <tr key={s.subject}>
            <th scope="row" className="pr-1 text-left text-xs font-semibold leading-tight text-slate-700 sm:text-[13px]">{s.subject}</th>
            {s.counts.map((v, i) => {
              const t = Math.min(1, v / data.scale);
              return <td key={i} className="p-0"><span className={`${css.light} flex h-8 items-center justify-center rounded-md text-[11px] font-bold tabular-nums sm:h-9`} style={{ background: v ? `rgba(37, 99, 235, ${0.12 + t * 0.78})` : "rgba(15,23,42,0.04)", color: t > 0.55 ? "#fff" : "#1e293b", boxShadow: lone && v === data.max ? "inset 0 0 0 2px var(--color-brass)" : undefined }}>{v || ""}</span></td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The archive as a map of years and subjects, then the topics to start with. */
export default function PyqIntelSection({ heatmaps, courses }: { heatmaps: HeatmapData[]; courses: boolean }) {
  const exam = usePickedExam();
  const data = heatmaps.find((h) => h.exam === exam) ?? heatmaps[0];
  if (!data) return null;
  const science = data.topTopics.filter((t) => /science/i.test(t.subject)).length;
  return (
    <section id="pyqs" aria-labelledby="pyq-title" className={`relative scroll-mt-14 sm:scroll-mt-16 overflow-hidden bg-field text-ink ${BAND}`}>
      <div aria-hidden className="dp-blueprint-light absolute inset-0" />
      <div className={`${WRAP} relative`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div>
            <Eyebrow>What UPSC repeats</Eyebrow>
            <Heading id="pyq-title">{data.top10Share}% of {data.label} previous year questions come from just 10 topics. <Accent>Study these first.</Accent></Heading>
            <Lead className="text-slate-600">Every past question here is tagged by subject, topic and year, so you can see what the paper keeps asking.</Lead>
            <Link href={questionsHref(data.exam)} onClick={() => { rememberIntent(data.exam); trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "practise", exam: data.exam }); }} className={`${BTN_INK} mt-7 max-sm:w-full`}>Practise {data.label} free<ArrowRight aria-hidden className="size-4" /></Link>
          </div>
          <figure className="relative min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_24px_60px_-30px_rgba(10,22,40,0.35)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <figcaption className={`${MONO} text-[11px] tracking-[0.16em] text-slate-600`}>Questions per subject, per year</figcaption>
              <ExamTabs label="Exam archive" exams={heatmaps.map((h) => ({ slug: h.exam, label: examLabel(h.exam) }))} active={data.exam} onPick={pickExam} />
            </div>
            {/* All the tables are in the HTML, so the figures can be read without a tap. */}
            {heatmaps.map((h) => <YearTable key={h.exam} data={h} hidden={h !== data} />)}
          </figure>
        </div>
        <ol aria-label={`Most asked ${data.label} topics since ${data.years[0]}`} className="mt-6 grid max-sm:hidden sm:mt-10 sm:grid-cols-5 sm:gap-3">
          {data.topTopics.map((t) => (
            <li key={t.topic} className="flex items-center gap-3 py-2.5 sm:flex-col sm:items-start sm:gap-1 sm:rounded-2xl sm:border sm:border-slate-200 sm:bg-white sm:p-5 sm:shadow-sm">
              <span className="w-14 text-2xl font-black tabular-nums tracking-tight sm:w-auto sm:text-4xl">{t.count}</span>
              <span className="text-sm font-bold leading-snug text-slate-700">{t.topic}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-600">
          <p>Times asked in UPSC papers, {data.years[0]} to {data.years[data.years.length - 1]}.</p>
          {courses && science > 1 && <Link href="#courses" onClick={() => trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "science", exam: data.exam })} className={`${LINK} text-blue-700 max-sm:hidden`}>{COUNT[science]} of these {science === 5 ? "" : "five "}are Science. Start free</Link>}
        </div>
      </div>
    </section>
  );
}
