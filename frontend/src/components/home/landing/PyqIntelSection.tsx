"use client";

import { useState } from "react";
import Link from "next/link";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLabel, questionsHref, rememberIntent } from "./landingExam";
import { BAND, BTN_BLUE, ExamTabs, Heading, WRAP } from "./ui";

/** The archive in one sentence, then the topics behind it. Lines run in from the edge like the beam above them. */
export default function PyqIntelSection({ heatmaps }: { heatmaps: HeatmapData[] }) {
  const [exam, setExam] = useState(heatmaps[0]?.exam ?? "");
  const data = heatmaps.find((h) => h.exam === exam) ?? heatmaps[0];
  if (!data) return null;
  const max = Math.max(...data.topTopics.map((t) => t.count));
  return (
    <section id="pyqs" aria-labelledby="pyq-title" className={`scroll-mt-16 bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <ExamTabs label="Exam archive" exams={heatmaps.map((h) => ({ slug: h.exam, label: examLabel(h.exam) }))} active={data.exam} onPick={setExam} />
        <Heading id="pyq-title" className="mt-7 max-w-[15em]">{data.top10Share}% of {data.label} questions come from just 10 topics.</Heading>
      </div>
      <ol key={data.exam} aria-label={`Most asked ${data.label} topics since ${data.years[0]}`} className="mt-10 grid gap-6 sm:mt-14 sm:gap-7">
        {data.topTopics.map((t, i) => (
          <li key={t.topic}>
            <div className={`${WRAP} flex items-baseline gap-2`}>
              <span className="min-w-[1.75em] text-2xl font-[680] tracking-[-0.03em] sm:text-4xl">{t.count}</span>
              <span className="min-w-0 text-[17px] font-medium sm:text-2xl">{t.topic}</span>
            </div>
            <div aria-hidden className={`dp-grow mt-2 h-[5px] sm:mt-3 ${i === 0 ? "bg-blue-600" : "bg-ink"}`} style={{ width: `${(t.count / max) * 88}%`, animationDelay: `${i * 0.06}s` }} />
          </li>
        ))}
      </ol>
      <div className={`${WRAP} mt-10 flex flex-col gap-5 sm:mt-14 sm:flex-row sm:items-center sm:gap-8`}>
        <Link href={questionsHref(data.exam)} onClick={() => { rememberIntent(data.exam); trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "practise", exam: data.exam }); }} className={BTN_BLUE}>Practise {data.label} free</Link>
        <p className="text-[17px] leading-relaxed text-ink/80">Questions asked in UPSC papers, {data.years[0]} to {data.years[data.years.length - 1]}.</p>
      </div>
    </section>
  );
}
