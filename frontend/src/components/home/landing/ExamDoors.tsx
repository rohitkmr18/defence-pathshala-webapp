"use client";

import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, questionsHref, rememberIntent } from "./landingExam";
import { BTN_BLUE, LINK } from "./ui";

/** The one decision the page asks for: your exam. Each button opens that exam's free questions. */
export default function ExamDoors({ section, id, ask }: { section: string; id: string; ask: string }) {
  return (
    <div>
      <p id={id} className="text-lg font-semibold tracking-[-0.01em] sm:text-xl">{ask}</p>
      <div role="group" aria-labelledby={id} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
        {LANDING_EXAMS.map((e) => (
          <Link key={e.slug} href={questionsHref(e.slug)} className={`${BTN_BLUE} !px-2`} onClick={() => {
            rememberIntent(e.slug);
            trackLearningEvent("landing_exam_selection", { exam: e.slug });
            trackLearningEvent("landing_practice_intent", { exam: e.slug, destination: questionsHref(e.slug) });
            trackLearningEvent("landing_cta_click", { section, cta: "practise", exam: e.slug });
          }}>{e.label}</Link>
        ))}
      </div>
      <Link href="/mock-tests" onClick={() => trackLearningEvent("landing_cta_click", { section, cta: "free_mock" })} className={`${LINK} mt-2.5 text-[17px] text-brass-soft`}>Or take your first full mock free</Link>
    </div>
  );
}
