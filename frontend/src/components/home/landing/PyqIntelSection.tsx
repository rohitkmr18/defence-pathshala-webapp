"use client";

import { useState } from "react";
import Link from "next/link";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLabel, questionsHref, rememberIntent } from "./landingExam";
import { BAND, BTN_BLUE, ExamTabs, LINK, SPLIT, WRAP } from "./ui";
import css from "./home.module.css";

/** One block for each question in a hundred. The step is the block picture's own scale: 420 px across, standing on (210, 267). */
const SIDE = 10, DX = 106.07, DY = 53.2, SIZE = 420;
const CELLS = Array.from({ length: SIDE * SIDE }, (_, n) => ({ n, i: Math.floor(n / SIDE), j: n % SIDE })).sort((a, b) => a.i + a.j - (b.i + b.j) || a.i - b.i);

function Hundred({ share }: { share: number }) {
  return (
    <svg aria-hidden viewBox="-1085 -190 2230 1290" className="h-auto w-full overflow-visible">
      {CELLS.map(({ n, i, j }) => (
        <image key={n} href={n < share ? "/home/block-brass.webp" : "/home/block-plain.webp"} width={SIZE} height={SIZE} x={(i - j) * DX - 210} y={(i + j) * DY - 267} className={css.block} style={{ animationDelay: `${(i + j) * 22}ms` }} />
      ))}
    </svg>
  );
}
const COUNT = ["", "One", "Two", "Three", "Four", "All five"];

/** The archive in one figure you can count, then the topics behind it. */
export default function PyqIntelSection({ heatmaps, courses }: { heatmaps: HeatmapData[]; courses: boolean }) {
  const [exam, setExam] = useState(heatmaps[0]?.exam ?? "");
  const data = heatmaps.find((h) => h.exam === exam) ?? heatmaps[0];
  if (!data) return null;
  const science = data.topTopics.filter((t) => /science/i.test(t.subject)).length;
  return (
    <section id="pyqs" aria-labelledby="pyq-title" className={`scroll-mt-16 overflow-hidden bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <div className={`grid gap-y-8 lg:items-center ${SPLIT}`}>
          <div>
            <ExamTabs label="Exam archive" exams={heatmaps.map((h) => ({ slug: h.exam, label: examLabel(h.exam) }))} active={data.exam} onPick={setExam} />
            <h2 id="pyq-title" className="mt-8 lg:mt-12">
              <span className="-ml-[0.05em] block text-[8rem] font-[560] leading-[0.8] tracking-[-0.075em] sm:text-[12rem] xl:text-[14rem]">{data.top10Share}%</span>{" "}
              <span className="mt-7 block max-w-[17em] text-balance text-[1.65rem] font-[560] leading-[1.15] tracking-[-0.03em] sm:text-[2.2rem]">of {data.label} questions come from just 10 topics. Study these first.</span>
            </h2>
            <Link href={questionsHref(data.exam)} onClick={() => { rememberIntent(data.exam); trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "practise", exam: data.exam }); }} className={`${BTN_BLUE} mt-8 max-sm:w-full`}>Practise {data.label} free</Link>
          </div>
          <div className="-mx-2 sm:mx-auto sm:w-[34rem] lg:mx-0 lg:w-[108%]"><Hundred key={data.exam} share={data.top10Share} /></div>
        </div>
        <ol aria-label={`Most asked ${data.label} topics since ${data.years[0]}`} className="mt-8 grid border-ink/15 max-lg:border-t lg:mt-16 lg:grid-cols-5 lg:gap-6">
          {data.topTopics.map((t) => (
            <li key={t.topic} className="flex items-baseline justify-between gap-4 border-ink/15 py-2.5 max-lg:border-b lg:flex-col lg:justify-start lg:gap-2 lg:border-t lg:pt-5">
              <span className="text-lg font-medium leading-tight tracking-[-0.02em] sm:text-xl lg:order-2">{t.topic}</span>
              <span className="text-xl font-[560] tracking-[-0.04em] sm:text-2xl lg:text-[3.4rem] lg:leading-none">{t.count}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-1 text-[17px] text-ink/80 lg:mt-8">
          <p>Times asked in UPSC papers, {data.years[0]} to {data.years[data.years.length - 1]}.</p>
          {courses && science > 1 && <Link href="#courses" onClick={() => trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "science", exam: data.exam })} className={`${LINK} text-ink`}>{COUNT[science]} of these {science === 5 ? "" : "five "}are Science. Start free</Link>}
        </div>
      </div>
    </section>
  );
}
