"use client";

import { useAnswered } from "./answered";
import ExamDoors from "./ExamDoors";
import { BAND, Heading, SPLIT, WRAP } from "./ui";

/** The same decision as the first screen, counting the question already answered there. */
export default function FinalCta() {
  const answered = useAnswered();
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className={`dp-studio relative overflow-hidden text-white ${BAND}`}>
      <div className={`${WRAP} grid gap-y-10 lg:items-end ${SPLIT}`}>
        <Heading id="final-cta-title">{answered ? "One down. Got 10 minutes for 10 more?" : "Got 10 minutes? Do 10 questions."}</Heading>
        <ExamDoors section="final" id="final-exams" ask={"Which exam is yours? Practise free."} />
      </div>
    </section>
  );
}
