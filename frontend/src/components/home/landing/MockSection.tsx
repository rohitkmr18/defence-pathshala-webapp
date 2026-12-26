"use client";

import { useState } from "react";
import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, examLabel, mocksHref } from "./landingExam";
import { sampleAttemptFor } from "./sampleAttempt";
import { BAND, BTN_BLUE, ExamTabs, Heading, Lead, SPLIT, WRAP } from "./ui";
import css from "./home.module.css";

/** The mock offer beside what it hands back: marks lost per subject, and so what to revise first. */
export default function MockSection() {
  const [exam, setExam] = useState(LANDING_EXAMS[0].slug);
  const a = sampleAttemptFor(exam);
  const lost = [...a.subjects].sort((x, y) => y.negatives - x.negatives).slice(0, 4);
  return (
    <section id="mocks" aria-labelledby="mock-title" className={`scroll-mt-16 ${css.night} relative overflow-hidden text-white ${BAND} lg:!pb-10`}>
      <div className={`${WRAP} grid gap-y-14 ${SPLIT}`}>
        <div className="relative flex min-w-0 flex-col items-start">
          <Heading id="mock-title" className="max-lg:max-w-[6.6em]">Know your score before exam day.</Heading>
          <Lead className="mt-5 text-slate-300">Sit the real paper’s length, clock and marking. When you submit, you see which subject cost you marks.</Lead>
          <Link href={mocksHref(exam)} onClick={() => trackLearningEvent("landing_cta_click", { section: "mocks", cta: "free_mock", exam })} className={`${BTN_BLUE} mt-8 max-sm:w-full`}>Take a free {examLabel(exam)} mock</Link>
          <p className="mt-4 max-w-[26rem] text-[15px] leading-relaxed text-slate-300 sm:text-base">Your first full mock is free, with the 30 coins you get when you sign up.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small static render */}
          <img src="/home/watch.webp" alt="" width={760} height={875} loading="lazy" className={`${css.watch} pointer-events-none absolute -right-8 -top-8 w-36 min-[375px]:-right-6 sm:right-0 sm:w-56 lg:static lg:mx-auto lg:mt-12 lg:w-[23rem]`} />
        </div>
        <div className="min-w-0">
          <ExamTabs dark label="Sample report" exams={LANDING_EXAMS} active={exam} onPick={setExam} />
          <div key={exam} className={`${css.pane} mt-4 rounded-3xl p-5 sm:p-10`}>
            <p className="text-[15px] text-slate-300 sm:text-[17px]">Sample report: {a.title}</p>
            <p className="mt-2 text-[4.4rem] font-[560] leading-none tracking-[-0.06em] sm:text-[8.5rem]">{a.score.toFixed(2)}<span className="ml-3 text-xl font-medium tracking-[-0.01em] text-slate-300 sm:text-2xl">of {a.maxMarks}</span></p>
            <table className="mt-8 w-full text-left text-[17px] sm:text-xl">
              <caption className="pb-2 text-left text-[15px] text-slate-300 sm:text-[17px]">Marks lost to wrong answers</caption>
              <tbody>
                {lost.map((s, i) => (
                  <tr key={s.subject} className={`border-t ${i === 0 ? "border-brass-soft text-brass-soft" : "border-white/12"}`}>
                    <th scope="row" className="py-3.5 pr-4 font-[550] sm:py-6">{s.subject}{i === 0 && <span className="block text-[15px] font-medium text-white sm:text-[17px]">Revise this first</span>}</th>
                    <td className="py-3.5 text-right align-top font-[650] tabular-nums sm:py-6">−{s.negatives.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
