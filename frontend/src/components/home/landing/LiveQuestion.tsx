"use client";

import { useState } from "react";
import Link from "next/link";
import type { HomeProof } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLinks, useLandingExam } from "./landingExam";
import { rememberIntent } from "./examIntent";
import { BTN_COAL, RING, WRAP } from "./ui";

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
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t-2 border-coal pt-4 text-[15px] sm:text-base">
        <p className="font-semibold">{q.source}</p>
        <p className="text-coal/75">Asked by UPSC. Tap your answer.</p>
      </div>
      <h2 id="live-question" className="mt-7 max-w-[17em] text-balance font-display text-[2.35rem] leading-[1.08] tracking-[-0.02em] sm:mt-10 sm:text-[3.6rem] lg:text-[4.9rem] lg:leading-[1.04]">{q.ask}</h2>
      <div role="group" aria-labelledby="live-question" className="mt-8 grid border-t border-coal/30 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
        {q.options.map((option, i) => {
          const correct = solved && i === q.answer;
          const wrong = solved && i === picked && !correct;
          return (
            <button key={option} type="button" disabled={solved} aria-pressed={picked === i}
              onClick={() => { setPicked(i); trackLearningEvent("landing_live_question", { exam, correct: i === q.answer }); }}
              className={`group flex min-h-16 items-center gap-4 border-b border-coal/30 py-3 text-left text-lg font-medium enabled:cursor-pointer sm:min-h-24 lg:border-b-0 lg:text-xl ${RING} ${solved && !correct && !wrong ? "text-coal/65" : ""}`}>
              <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full border-2 text-base font-semibold transition-colors sm:size-13 ${correct ? "border-olive bg-olive text-white" : wrong ? "border-signal bg-signal text-white" : "border-current group-enabled:group-hover:bg-coal group-enabled:group-hover:text-ivory"}`}>{"ABCD"[i]}</span>
              {option}
            </button>
          );
        })}
      </div>
      <div className="grid items-end gap-7 border-t border-coal/30 pt-7 lg:grid-cols-[1.5fr_auto] lg:gap-16">
        <p role="status" className="min-h-[5.4rem] max-w-[38rem] text-lg leading-relaxed sm:min-h-16 sm:text-xl sm:leading-relaxed">
          {solved
            ? <><strong className={`font-semibold ${picked === q.answer ? "text-olive" : "text-signal"}`}>{picked === q.answer ? "Correct. " : `The answer is ${"ABCD"[q.answer]}. `}</strong>{q.why}</>
            : <>Every past question on Defence Pathshala opens like this: answer first, then the reason{total ? <>. There are {total.toLocaleString("en-IN")} of them, free</> : null}.</>}
        </p>
        <Link href={links.primary} onClick={() => { rememberIntent(exam); trackLearningEvent("landing_cta_click", { section: "live_question", cta: "decode_pyqs", exam }); }} className={`${BTN_COAL} sm:justify-self-start`}>
          {links.afcat ? links.primaryLabel : "Attempt the next one"}
        </Link>
      </div>
    </>
  );
}

export default function LiveQuestion({ proof }: { proof: HomeProof | null }) {
  const [exam] = useLandingExam();
  const q = QUESTIONS[exam] ?? QUESTIONS.cds;
  return (
    <section aria-labelledby="live-question" className="bg-parade pb-16 pt-14 text-coal sm:pb-24 sm:pt-20 lg:pt-24">
      <div className={WRAP}><Card key={q.source} q={q} exam={exam} total={proof?.totalPyqs ?? null} /></div>
    </section>
  );
}
