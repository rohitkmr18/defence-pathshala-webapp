"use client";

import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { freeMockLabel, rememberIntent } from "./examIntent";
import { examLabel, examLinks, useLandingExam } from "./landingExam";
import { useMeritName } from "./meritName";
import { BTN_COAL, BTN_LINE, Heading, LINK, WRAP } from "./ui";

/** The board again, down to the one line that matters: the visitor's exam, and the name they wrote at the top. */
export default function FinalCta({ courses }: { courses: { href: string } | null }) {
  const [exam] = useLandingExam();
  const name = useMeritName();
  const links = examLinks(exam);
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "final", cta, exam });
  const cell = "font-display text-[1.4rem] leading-none min-[375px]:text-[1.95rem] sm:text-[3.6rem] lg:text-[5rem]";
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className="bg-khaki py-16 text-coal sm:py-24 lg:py-32">
      <div className={WRAP}>
        <Heading id="final-cta-title">The next line is yours.</Heading>
        <p className="mt-9 grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-4 min-[375px]:gap-x-6 border-y-2 border-coal py-6 sm:gap-x-14 sm:py-9 lg:gap-x-24">
          <span className={`${cell} whitespace-nowrap`}>{examLabel(exam)}</span><span className={cell}>Next</span><span className={`${cell} truncate py-1`}>{name || "Your name"}</span>
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href={links.mocks} onClick={() => track("free_mock")} className={BTN_COAL}>{freeMockLabel(exam)}</Link>
          <Link href={links.primary} onClick={() => { rememberIntent(exam); track(links.afcat ? "afcat_exam_guide" : "decode_pyqs"); }} className={`${BTN_LINE} hover:bg-coal hover:text-ivory`}>{links.afcat ? links.primaryLabel : "Attempt PYQs"}</Link>
          {courses && <Link href={courses.href} onClick={() => track("courses")} className={`${LINK} justify-center sm:ml-5`}>See the science courses</Link>}
        </div>
      </div>
    </section>
  );
}
