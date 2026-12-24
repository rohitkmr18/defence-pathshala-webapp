"use client";

import { useAnswered } from "./answered";
import ExamDoors from "./ExamDoors";
import { BAND, Heading, SPLIT, WRAP } from "./ui";

/** The same decision as the first screen, counting the question already answered there. */
export default function FinalCta({ total }: { total: number | null }) {
  const answered = useAnswered();
  const n = (v: number) => v.toLocaleString("en-IN");
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className={`dp-studio relative overflow-hidden text-white ${BAND}`}>
      <div className={`${WRAP} grid gap-y-10 lg:items-end ${SPLIT}`}>
        <Heading id="final-cta-title">{total ? (answered ? `One answered. ${n(total - 1)} to go.` : `${n(total)} questions. Start with one.`) : "Real questions. Start with one."}</Heading>
        <ExamDoors section="final" id="final-exams" ask={answered ? "Which exam is yours? Keep going, free." : "Which exam is yours? Practise free."} />
      </div>
    </section>
  );
}
