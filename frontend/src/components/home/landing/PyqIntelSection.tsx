"use client";

import { useState } from "react";
import Link from "next/link";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLinks, useLandingExam } from "./landingExam";
import { rememberIntent } from "./examIntent";
import ExamTabs from "./ExamTabs";
import { BAND, BTN_INK, Heading, Lead, WRAP } from "./ui";

/** Blue deepens with the count and stops while dark figures still read easily on it. */
const cellColor = (v: number, max: number) => `color-mix(in srgb, var(--color-blue-600) ${Math.round(Math.min(1, v / max) * 62)}%, var(--color-white))`;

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
    // With only a few years in the archive the two counts can match; then one line says it.
    ...(data.everyYearTopics === data.recurringTopics ? [] : [{ value: String(data.everyYearTopics), text: <>{data.everyYearTopics === 1 ? "topic appears" : "topics appear"} in every single year</> }]),
  ];

  return (
    <section id="pyqs" aria-labelledby="pyq-intel-title" className={`scroll-mt-20 dp-blueprint-light bg-field text-ink ${BAND}`}>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-20`}>
        <div className="min-w-0">
          <Heading id="pyq-intel-title" accent="We measured how much.">UPSC repeats itself.</Heading>
          <Lead className="mt-5">Every previous year question here is tagged by subject, topic and year, so you know what to study before you open a book.</Lead>
          <dl className="mt-7 divide-y divide-ink/25 border-y border-ink/25">
            {facts.map((fact, i) => (
              <div key={i} className="grid grid-cols-[6.5rem_1fr] items-center gap-4 py-4 sm:grid-cols-[8.5rem_1fr]">
                <dd className="font-black tracking-[-0.03em] text-[2.3rem] leading-none sm:text-[2.8rem]">{fact.value}</dd>
                <dt className="text-[17px] leading-snug">{fact.text}</dt>
              </div>
            ))}
          </dl>
          {links.pyqs && (
            <Link href={links.pyqs} onClick={() => { rememberIntent(data.exam); trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "decode_pyqs", exam: data.exam }); }} className={`${BTN_INK} mt-8 w-full sm:w-auto`}>
              Practise {data.label} PYQs free
            </Link>
          )}
        </div>

        <figure className="min-w-0 rounded-3xl bg-white p-4 shadow-[0_24px_60px_-30px_rgb(10_22_40/0.35)] ring-1 ring-slate-200 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <figcaption className="text-[15px] font-semibold text-ink">Questions asked, by subject and year</figcaption>
            <ExamTabs label="Exam archive" exams={heatmaps.map((h) => ({ slug: h.exam, label: h.exam === "capf" ? "CAPF AC" : h.exam.toUpperCase() }))} active={data.exam} onPick={(slug) => setPicked({ exam: slug, forExam: landingExam })} />
          </div>
          <table className="mt-5 w-full table-fixed border-separate border-spacing-[3px] sm:border-spacing-1">
            <caption className="sr-only">{data.label} previous year questions by subject and year</caption>
            <colgroup><col className="w-[36%] min-[375px]:w-[30%] sm:w-[27%]" />{data.years.map((y) => <col key={y} />)}</colgroup>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Subject</span></th>
                {data.years.map((y) => <th key={y} scope="col" className="pb-1 text-center text-[11px] font-medium tabular-nums text-ink/75 sm:text-[13px]"><span className="sr-only">{y}</span><span aria-hidden>{`’${String(y).slice(2)}`}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {data.subjects.map((s) => (
                <tr key={s.subject}>
                  <th scope="row" className="pr-1.5 text-left text-xs font-medium leading-tight [overflow-wrap:anywhere] sm:text-[13px]">{s.subject}</th>
                  {s.counts.map((v, col) => (
                    <td key={col} title={`${s.subject}, ${data.years[col]}: ${v} questions`} className="h-9 rounded-md text-center text-xs font-semibold tabular-nums sm:h-11 sm:text-sm"
                      style={{ background: cellColor(v, data.max) }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-5 text-[13px] leading-relaxed text-ink/80"><span className="font-semibold text-ink">Most asked: </span>{data.topTopics.map((t) => `${t.topic} (${t.count})`).join(", ")}</p>
        </figure>
      </div>
    </section>
  );
}
