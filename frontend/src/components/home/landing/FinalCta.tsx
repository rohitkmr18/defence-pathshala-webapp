"use client";

import { useAnswered } from "./answered";
import ExamDoors from "./ExamDoors";
import { Accent, BAND, Eyebrow, WRAP } from "./ui";

/** The same decision as the first screen, counting the question already answered there. */
export default function FinalCta() {
  const answered = useAnswered();
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className={`relative overflow-hidden bg-ink text-white ${BAND}`}>
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0" />
      <div aria-hidden className="absolute left-1/2 top-0 h-80 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-blue-600/25 blur-[120px]" />
      <div className={`${WRAP} relative text-center`}>
        <Eyebrow dark>Your next ten minutes</Eyebrow>
        <h2 id="final-cta-title" className="mx-auto mt-5 max-w-4xl text-balance text-4xl font-black leading-[1.1] tracking-tight sm:text-6xl">{answered ? <>One down. <Accent dark>Got 10 minutes for 10 more?</Accent></> : <>Got 10 minutes? <Accent dark>Do 10 questions.</Accent></>}</h2>
        <div className="mx-auto mt-8 max-w-xl"><ExamDoors section="final" id="final-exams" ask="Which exam is yours? Practise free." /></div>
      </div>
    </section>
  );
}
