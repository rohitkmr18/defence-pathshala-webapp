"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";
import { examLabel, examLinks, useLandingExam } from "./landingExam";
import { BTN, BTN_BLUE, Heading, RING, WRAP } from "./ui";

export default function FinalCta({ courses }: { courses: { href: string; price: string } | null }) {
  const [exam] = useLandingExam();
  const links = examLinks(exam);
  const track = (cta: string) => trackLearningEvent("landing_cta_click", { section: "final", cta, exam });
  const remember = () => {
    if (links.afcat) rememberExamMode("afcat");
    else { rememberExamMode(links.nda ? "nda" : "cds"); rememberPaperChoice(links.entryPaper); }
  };
  return (
    <section id="final-cta" aria-labelledby="final-cta-title" className="relative overflow-hidden bg-ink py-16 text-white sm:py-24">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50rem_24rem_at_80%_20%,#17386b_0%,transparent_70%)]" />
      <div className={`relative ${WRAP} grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16`}>
        <div>
          <Heading id="final-cta-title" className="lg:text-[4.2rem]">Your next mock deserves a <span className="text-brass-soft">debrief.</span></Heading>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Start with {examLabel(exam)} today. PYQs need no account. Sign in when you want your analysis saved.</p>
        </div>
        <div className="grid gap-3">
          <Link href={links.primary} onClick={() => { remember(); track(links.afcat ? "afcat_exam_guide" : "decode_pyqs"); }} className={BTN_BLUE}>
            {links.primaryLabel}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link href={links.mocks} onClick={() => track("dp_mock_tests")} className={`${BTN} border-2 border-brass/60 bg-brass/10 text-white hover:border-brass-soft hover:bg-brass/20`}>{links.mockLabel}</Link>
          {courses && <Link href={courses.href} onClick={() => track("courses")} className={`inline-flex min-h-11 items-center justify-center rounded-xl text-[15px] font-medium text-slate-300 underline decoration-white/25 underline-offset-4 hover:text-white ${RING}`}>Or see the science courses, {courses.price} each</Link>}
        </div>
      </div>
    </section>
  );
}
