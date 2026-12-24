"use client";

import { useState } from "react";
import Link from "next/link";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLabel, questionsHref, rememberIntent } from "./landingExam";
import { BAND, BTN_BLUE, ExamTabs, SPLIT, WRAP } from "./ui";

/** The archive in one figure, beside the topics behind it. */
export default function PyqIntelSection({ heatmaps }: { heatmaps: HeatmapData[] }) {
  const [exam, setExam] = useState(heatmaps[0]?.exam ?? "");
  const data = heatmaps.find((h) => h.exam === exam) ?? heatmaps[0];
  if (!data) return null;
  const max = Math.max(...data.topTopics.map((t) => t.count));
  return (
    <section id="pyqs" aria-labelledby="pyq-title" className={`scroll-mt-16 bg-white text-ink ${BAND}`}>
      <div className={`${WRAP} grid gap-y-12 lg:items-center ${SPLIT}`}>
        <div>
          <ExamTabs label="Exam archive" exams={heatmaps.map((h) => ({ slug: h.exam, label: examLabel(h.exam) }))} active={data.exam} onPick={setExam} />
          <h2 id="pyq-title" className="mt-8">
            <span className="dp-figure -ml-[0.05em] block text-[8.5rem] font-semibold leading-[0.82] tracking-[-0.07em] sm:text-[13rem] xl:text-[15rem]">{data.top10Share}%</span>{" "}
            <span className="mt-6 block max-w-[17em] text-balance text-[1.65rem] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[2.2rem]">of {data.label} questions come from just 10 topics. Study these first.</span>
          </h2>
          <Link href={questionsHref(data.exam)} onClick={() => { rememberIntent(data.exam); trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "practise", exam: data.exam }); }} className={`${BTN_BLUE} mt-8 max-sm:w-full`}>Practise {data.label} free</Link>
        </div>
        <div>
          <ol key={data.exam} aria-label={`Most asked ${data.label} topics since ${data.years[0]}`} className="grid gap-5 sm:gap-8">
            {data.topTopics.map((t, i) => (
              <li key={t.topic}>
                <div className="flex items-baseline justify-between gap-4 tracking-[-0.02em]">
                  <span className="min-w-0 text-lg font-medium sm:text-2xl">{t.topic}</span>
                  <span className="text-lg font-semibold sm:text-2xl">{t.count}</span>
                </div>
                <div aria-hidden className="mt-2.5 h-2.5 rounded-full bg-slate-100">
                  <div className={`dp-grow h-full rounded-full ${i === 0 ? "dp-brass" : "dp-navy-bar"}`} style={{ width: `${(t.count / max) * 100}%`, animationDelay: `${i * 0.06}s` }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[17px] text-ink/80">Questions asked in UPSC papers, {data.years[0]} to {data.years[data.years.length - 1]}.</p>
        </div>
      </div>
    </section>
  );
}
