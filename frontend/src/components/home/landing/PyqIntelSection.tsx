"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLinks, useLandingExam } from "./landingExam";
import { BAND, BTN_BLUE, Heading, Lead, RING, WRAP } from "./ui";

const cellColor = (v: number, max: number) => (v === 0 ? "#f1f5f9" : `rgba(37, 99, 235, ${0.1 + Math.min(1, v / max) * 0.85})`);

export default function PyqIntelSection({ heatmaps }: { heatmaps: HeatmapData[] }) {
  const [landingExam] = useLandingExam();
  // A manual tab pick holds until the hero's exam changes; then the heatmap follows the hero again.
  const [picked, setPicked] = useState<{ exam: string; forExam: string } | null>(null);
  if (heatmaps.length === 0) return null;
  const followed = heatmaps.some((h) => h.exam === landingExam) ? landingExam : heatmaps[0].exam;
  const active = picked && picked.forExam === landingExam ? picked.exam : followed;
  const data = heatmaps.find((h) => h.exam === active) ?? heatmaps[0];
  const links = examLinks(data.exam);
  const facts = [
    { value: `${data.top10Share}%`, text: <>of {data.label} questions come from just 10 topics</> },
    { value: String(data.recurringTopics), text: <>{data.recurringTopics === 1 ? "topic is" : "topics are"} asked in at least half the papers since {data.years[0]}</> },
    { value: String(data.everyYearTopics), text: <>{data.everyYearTopics === 1 ? "topic appears" : "topics appear"} in every single year</> },
  ];

  return (
    <section id="pyqs" aria-labelledby="pyq-intel-title" className={`scroll-mt-20 bg-white ${BAND}`}>
      <div className={`${WRAP} grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16`}>
        <div className="min-w-0">
          <Heading id="pyq-intel-title" className="text-ink">UPSC repeats itself. We measured how much.</Heading>
          <Lead className="mt-5">Every previous year question here is tagged by subject, topic and year, so you know what to study before you open a book.</Lead>
          <dl className="mt-7 divide-y divide-slate-200 border-y border-slate-200">
            {facts.map((fact, i) => (
              <div key={i} className="grid grid-cols-[5.5rem_1fr] items-center gap-3 py-3.5 sm:grid-cols-[6.5rem_1fr]">
                <dd className="text-[2rem] font-semibold leading-none tabular-nums tracking-[-0.04em] text-blue-700 sm:text-[2.4rem]">{fact.value}</dd>
                <dt className="text-[15px] leading-snug text-slate-700">{fact.text}</dt>
              </div>
            ))}
          </dl>
          {links.pyqs && (
            <Link href={links.pyqs} onClick={() => trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "decode_pyqs", exam: data.exam })} className={`${BTN_BLUE} mt-8 w-full sm:w-auto`}>
              Practise {data.label} PYQs free<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          )}
        </div>

        <figure className="min-w-0 rounded-3xl bg-field p-4 ring-1 ring-slate-200/80 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <figcaption className="text-[15px] font-semibold tracking-tight text-ink">Questions asked, by subject and year</figcaption>
            <div role="tablist" aria-label="Exam archive" className="flex gap-1 rounded-xl bg-slate-200/70 p-1">
              {heatmaps.map((h) => (
                <button key={h.exam} role="tab" type="button" aria-selected={h.exam === data.exam} onClick={() => setPicked({ exam: h.exam, forExam: landingExam })}
                  className={`min-h-9 rounded-lg px-3 text-[13px] font-semibold transition-colors ${RING} ${h.exam === data.exam ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}>
                  {h.exam === "capf" ? "CAPF AC" : h.exam.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <table className="mt-5 w-full table-fixed border-separate border-spacing-[3px] sm:border-spacing-1">
            <caption className="sr-only">{data.label} previous year questions by subject and year</caption>
            <colgroup><col className="w-[29%] sm:w-[27%]" />{data.years.map((y) => <col key={y} />)}</colgroup>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Subject</span></th>
                {data.years.map((y) => <th key={y} scope="col" className="pb-1 text-center text-[11px] font-medium tabular-nums text-slate-500 sm:text-xs"><span className="sr-only">{y}</span><span aria-hidden>{`’${String(y).slice(2)}`}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {data.subjects.map((s) => (
                <tr key={s.subject}>
                  <th scope="row" className="pr-1.5 text-left text-xs font-medium leading-tight text-slate-700 [overflow-wrap:anywhere] sm:text-[13px]">{s.subject}</th>
                  {s.counts.map((v, col) => (
                    <td key={col} title={`${s.subject}, ${data.years[col]}: ${v} questions`} className="h-9 rounded-md text-center text-[11px] font-semibold tabular-nums sm:h-10 sm:text-xs"
                      style={{ background: cellColor(v, data.max), color: v / data.max > 0.5 ? "#fff" : "#334155" }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-5 text-[13px] leading-relaxed text-slate-600"><span className="font-semibold text-ink">Most asked: </span>{data.topTopics.map((t) => `${t.topic} (${t.count})`).join(", ")}</p>
        </figure>
      </div>
    </section>
  );
}
