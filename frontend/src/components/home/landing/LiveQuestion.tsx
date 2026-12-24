"use client";

import { useState } from "react";
import Link from "next/link";
import type { HomeProof } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, examLabel, examLinks, useLandingExam } from "./landingExam";
import { rememberIntent } from "./examIntent";
import ExamTabs from "./ExamTabs";
import { BTN_BLUE, RING, WRAP } from "./ui";

interface Question { source: string; ask: string; options: string[]; answer: number; why: string }

/** Real UPSC questions, worded and ordered as in the paper. AFCAT papers are not published, so AFCAT borrows the CDS one. */
const QUESTIONS: Record<string, Question> = {
  nda: {
    source: "NDA I 2025, General Ability Test",
    ask: "If the length of a copper wire is increased by twice, then its resistivity will be",
    options: ["Doubled", "Halved", "Same", "One-fourth"], answer: 2,
    why: "Resistivity belongs to the material, not to the wire. A longer wire has more resistance, but copper stays copper.",
  },
  cds: {
    source: "CDS I 2021, General Knowledge",
    ask: "National Disaster Management Authority is headed by",
    options: ["the Prime Minister", "the Home Minister", "the President", "the Health Minister"], answer: 0,
    why: "The Disaster Management Act, 2005 makes the Prime Minister its chairperson, ex officio.",
  },
  capf: {
    source: "CAPF AC 2021, Paper I",
    ask: "Which one of the following is the only riverine major port in India?",
    options: ["Mormugao", "Deendayal", "Kolkata", "Paradip"], answer: 2,
    why: "Kolkata stands on the Hooghly, well inland. The other three are on the coast.",
  },
};

function Card({ q, exam, total }: { q: Question; exam: string; total: number | null }) {
  const [picked, setPicked] = useState<number | null>(null);
  const links = examLinks(exam);
  const solved = picked !== null;
  return (
    <>
      <p className="mt-7 text-[15px] text-ink/75 sm:text-base"><strong className="font-bold text-ink">{q.source}.</strong> Tap your answer.</p>
      <h2 id="live-question" className="mt-3 max-w-[22em] text-balance text-[1.75rem] font-black leading-[1.15] tracking-[-0.025em] sm:text-[2.6rem] lg:text-[3rem]">{q.ask}</h2>
      <div role="group" aria-labelledby="live-question" className="mt-7 grid gap-3 sm:mt-9 sm:grid-cols-2 lg:grid-cols-4">
        {q.options.map((option, i) => {
          const correct = solved && i === q.answer;
          const wrong = solved && i === picked && !correct;
          return (
            <button key={option} type="button" disabled={solved} aria-pressed={picked === i}
              onClick={() => { setPicked(i); trackLearningEvent("landing_live_question", { exam, correct: i === q.answer }); }}
              className={`group flex min-h-16 items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition-colors enabled:cursor-pointer lg:min-h-20 ${RING} ${correct ? "border-emerald-600 bg-emerald-50" : wrong ? "border-rose-600 bg-rose-50" : solved ? "border-slate-200 text-ink/70" : "border-slate-200 bg-white hover:border-blue-600"}`}>
              <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full text-base font-bold transition-colors ${correct ? "bg-emerald-700 text-white" : wrong ? "bg-rose-600 text-white" : "bg-slate-100 text-ink group-enabled:group-hover:bg-blue-600 group-enabled:group-hover:text-white"}`}>{"ABCD"[i]}</span>
              {option}
            </button>
          );
        })}
      </div>
      <div className="grid items-end gap-7 pt-7 lg:grid-cols-[1.5fr_auto] lg:gap-16">
        <p role="status" className="min-h-[5.4rem] max-w-[38rem] text-lg leading-relaxed sm:min-h-16 sm:text-xl sm:leading-relaxed">
          {solved
            ? <><strong className={`font-semibold ${picked === q.answer ? "text-emerald-700" : "text-rose-600"}`}>{picked === q.answer ? "Correct. " : `The answer is ${"ABCD"[q.answer]}. `}</strong>{q.why}</>
            : <>Every past question on Defence Pathshala opens like this: answer first, then the reason{total ? <>. There are {total.toLocaleString("en-IN")} of them, free</> : null}.</>}
        </p>
        <Link href={links.primary} onClick={() => { rememberIntent(exam); trackLearningEvent("landing_cta_click", { section: "live_question", cta: "decode_pyqs", exam }); }} className={`${BTN_BLUE} sm:justify-self-start`}>
          {links.afcat ? links.primaryLabel : "Attempt the next one"}
        </Link>
      </div>
    </>
  );
}

const TABS = LANDING_EXAMS.filter((e) => QUESTIONS[e.slug]).map((e) => ({ slug: e.slug, label: examLabel(e.slug) }));

export default function LiveQuestion({ proof }: { proof: HomeProof | null }) {
  const [landingExam] = useLandingExam();
  // A tab picked here holds until the exam at the top changes.
  const [picked, setPicked] = useState<{ exam: string; forExam: string } | null>(null);
  const wanted = picked?.forExam === landingExam ? picked.exam : landingExam;
  const exam = QUESTIONS[wanted] ? wanted : "cds";
  return (
    <section aria-labelledby="live-question" className="bg-white py-14 text-ink sm:py-20 lg:py-24">
      <div className={WRAP}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg font-bold sm:text-xl">Try a real one now</p>
          <ExamTabs label="Question from" exams={TABS} active={exam} onPick={(slug) => setPicked({ exam: slug, forExam: landingExam })} />
        </div>
        <Card key={exam} q={QUESTIONS[exam]} exam={landingExam === "afcat" && !picked ? "afcat" : exam} total={proof?.totalPyqs ?? null} />
      </div>
    </section>
  );
}
