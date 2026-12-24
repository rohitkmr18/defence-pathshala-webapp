"use client";

import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { freeMockLabel, rememberIntent } from "./examIntent";
import { examLinks, useLandingExam } from "./landingExam";
import { BTN_BLUE, BTN_LINE, Heading, LINK, NAVY, WRAP } from "./ui";

export default function FinalCta({ courses }: { courses: { href: string } | null }) {
  const [exam] = useLandingExam();
  const links = examLinks(exam);
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "final", cta, exam });
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className={`${NAVY} relative isolate border-t border-white/12 py-20 [--accent:var(--color-brass-soft)] sm:py-28`}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50rem_26rem_at_50%_0%,rgb(37_99_235/0.38),transparent_72%)]" />
      <div className={`${WRAP} text-center`}>
        <Heading id="final-cta-title" accent="debrief." className="mx-auto max-w-[12em]">Your next mock deserves a</Heading>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={links.mocks} onClick={() => track("free_mock")} className={BTN_BLUE}>{freeMockLabel(exam)}</Link>
          <Link href={links.primary} onClick={() => { rememberIntent(exam); track(links.afcat ? "afcat_exam_guide" : "decode_pyqs"); }} className={BTN_LINE}>{links.afcat ? links.primaryLabel : "Attempt PYQs"}</Link>
        </div>
        {courses && <Link href={courses.href} onClick={() => track("courses")} className={`${LINK} mt-5`}>See the science courses</Link>}
      </div>
    </section>
  );
}
