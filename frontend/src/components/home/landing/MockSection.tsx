"use client";

import { useState } from "react";
import Link from "@/components/common/AppLink";
import { ArrowRight, Check, Target } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, examLabel, mocksHref } from "./landingExam";
import { usePickedExam } from "./pickedExam";
import { sampleAttemptFor } from "./sampleAttempt";
import { Accent, BAND, Blueprint, BTN_BRASS, Eyebrow, ExamTabs, Heading, Lead, Window, WRAP } from "./ui";
import Tilt from "./Tilt";
import css from "./home.module.css";

const R = 52, ROUND = 2 * Math.PI * R;

/** The mock offer beside the report it hands back: the score, then marks lost per subject and so what to revise first. */
export default function MockSection() {
  const picked = usePickedExam();
  const [own, setExam] = useState<string | null>(null);
  const exam = own ?? picked ?? LANDING_EXAMS[0].slug;
  const a = sampleAttemptFor(exam);
  const sum = (f: (s: (typeof a.subjects)[number]) => number) => a.subjects.reduce((n, s) => n + f(s), 0);
  const correct = sum((s) => s.correct), tried = correct + sum((s) => s.wrong);
  const lost = [...a.subjects].sort((x, y) => y.negatives - x.negatives).slice(0, 4);
  return (
    <section id="mocks" aria-labelledby="mock-title" className={`relative scroll-mt-14 sm:scroll-mt-16 overflow-hidden bg-ink text-white ${BAND}`}>
      <Blueprint glow="-left-32 bottom-0" />
      <div className={`${WRAP} relative grid gap-10 lg:grid-cols-[1fr_32rem] lg:items-center lg:gap-14`}>
        <div className="min-w-0">
          <Eyebrow dark>CDS, NDA, CAPF AC and AFCAT mock tests</Eyebrow>
          <Heading id="mock-title">Take a full mock test. Know your score <Accent dark>before exam day.</Accent></Heading>
          <Lead className="text-slate-300">Sit the real paper’s length, clock and marking. When you submit, you see which subject cost you marks.</Lead>
          <Link href={mocksHref(exam)} onClick={() => trackLearningEvent("landing_cta_click", { section: "mocks", cta: "free_mock", exam })} className={`${BTN_BRASS} mt-7 max-sm:w-full`}>Take a free {examLabel(exam)} mock<ArrowRight aria-hidden className="size-4" /></Link>
          <p className="mt-4 flex max-w-md items-start gap-2 text-sm leading-relaxed text-slate-300"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-400" />Your first full mock is free, with the 30 coins you get when you sign up.</p>
        </div>
        <div className="min-w-0">
          <ExamTabs dark label="Sample report" exams={LANDING_EXAMS} active={exam} onPick={setExam} />
          <Tilt reach={4} className="mt-5">
          <div aria-hidden className={`${css.drift} absolute -right-8 -top-[4.4rem] z-10 max-lg:hidden`} style={{ transform: "translateZ(80px)" }}><p className={`${css.float} ${css.paper} rounded-2xl px-4 py-3 text-xs font-semibold text-slate-600`}><span className="block text-2xl font-black tabular-nums tracking-tight text-ink">01:12:45</span>left on the real clock</p></div>
          <Window title="Sample mock report">
            <div key={exam} className={`p-4 sm:p-6 ${css.arrive}`}>
              <p className="font-bold sm:text-lg">{a.title}</p>
              <div className="mt-4 flex items-center gap-4 sm:gap-5">
                <div className="relative size-28 shrink-0 sm:size-32">
                  <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
                    <defs><linearGradient id="dpRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#e3c766" /></linearGradient></defs>
                    <circle cx="60" cy="60" r={R} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="9" />
                    <circle cx="60" cy="60" r={R} fill="none" stroke="url(#dpRing)" strokeWidth="9" strokeLinecap="round" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - a.score / a.maxMarks)} />
                  </svg>
                  <p className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-black tabular-nums">{a.score.toFixed(2)}</span><span className="text-xs font-semibold text-slate-300">of {a.maxMarks}</span></p>
                </div>
                <dl className="grid flex-1 grid-cols-2 gap-2">
                  {[["Accuracy", `${((correct / tried) * 100).toFixed(1)}%`], ["Attempted", `${tried}/${sum((s) => s.total)}`], ["Correct", correct], ["Negatives", `−${sum((s) => s.negatives).toFixed(2)}`]].map(([k, v], i) => (
                    <div key={k} className={`rounded-xl px-2.5 py-2 ring-1 ${i === 3 ? "bg-rose-500/10 ring-rose-400/30" : "bg-white/5 ring-white/10"}`}>
                      <dt className={`text-[11px] font-semibold ${i === 3 ? "text-rose-200" : "text-blue-200"}`}>{k}</dt><dd className="mt-0.5 text-sm font-black tabular-nums sm:text-base">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <table className="mt-5 w-full border-separate text-left" style={{ borderSpacing: "0 6px" }}>
                <caption className="pb-1 text-left text-xs font-semibold text-slate-300">Marks lost to wrong answers</caption>
                <tbody>
                  {lost.map((s, i) => (
                    <tr key={s.subject} className={`${i === 0 ? css.gold : css.pane} ${i > 1 ? "max-sm:hidden" : ""}`} style={{ borderRadius: 12 }}>
                      <th scope="row" className="rounded-l-xl py-2.5 pl-3.5 pr-3 text-sm font-bold sm:text-[15px]">{s.subject}{i === 0 && <span className="block text-xs font-semibold text-brass-soft">Revise this first</span>}</th>
                      <td className={`rounded-r-xl py-2.5 pr-3.5 text-right font-mono text-sm font-bold tabular-nums ${i === 0 ? "text-brass-soft" : "text-rose-200"}`}>−{s.negatives.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Window>
          <div aria-hidden className={`${css.drift} absolute -bottom-8 -left-14 z-10 max-lg:hidden`} style={{ transform: "translateZ(100px)", animationDelay: "-3s" }}><p className={`${css.float} dp-brass flex items-center gap-3 rounded-2xl py-3 pl-3.5 pr-5 text-sm font-black text-ink`}><Target className="size-5" />Next: 10 {lost[0].subject} questions</p></div>
          </Tilt>
        </div>
      </div>
    </section>
  );
}
