"use client";

import { useEffect } from "react";
import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { LANDING_EXAMS, examLabel, examLinks, useLandingExam } from "./landing/landingExam";
import { freeMockLabel, rememberIntent } from "./landing/examIntent";
import ReportCard from "./landing/ReportCard";
import { BTN_BLUE, BTN_LINE, LINK, NAVY, RING, WRAP } from "./landing/ui";

export default function HeroSection({ courses }: { courses: { href: string; price: string } | null }) {
  const [exam, setExam] = useLandingExam();
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);
  const links = examLinks(exam);

  function practise() {
    rememberIntent(exam);
    const cta = links.afcat ? "afcat_exam_guide" : "decode_pyqs";
    trackLearningEvent("landing_practice_intent", { exam, destination: links.primary });
    trackLearningEvent("home_tile_click", { tile: cta, exam });
    trackLearningEvent("landing_cta_click", { section: "hero", cta, exam });
  }

  const coursesLine = courses && (
    <Link href={courses.href} onClick={() => trackLearningEvent("landing_cta_click", { section: "hero", cta: "courses_line", exam })} className={`${LINK} text-[15px] text-brass-soft`}>Science courses, {courses.price} each. First lesson free.</Link>
  );

  return (
    <section aria-label="Exam preparation" className={`${NAVY} relative isolate [--accent:var(--color-blue-400)]`}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_34rem_at_22%_0%,rgb(37_99_235/0.32),transparent_70%)]" />
      <div className={`${WRAP} grid items-center gap-12 pb-14 pt-8 sm:pb-20 sm:pt-14 lg:min-h-[min(calc(100svh-4.5rem),52rem)] lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:py-12`}>
        <div className="min-w-0">
          <h1 className="dp-rise text-[2.55rem] font-black leading-[1.02] tracking-[-0.035em] min-[375px]:text-[2.95rem] sm:text-[4.4rem] xl:text-[4.9rem]">
            <span className="block">Every PYQ decoded.</span> <span className="block text-(--accent)">Every mock debriefed.</span>
          </h1>
          <p style={{ animationDelay: "0.06s" }} className="dp-description dp-rise mt-5 max-w-[33rem] text-[17px] leading-relaxed text-slate-300 sm:text-xl sm:leading-relaxed">
            Prepare like an officer. Free PYQs, full mocks and a report that shows where your marks leaked and what to revise next.
          </p>
          <fieldset style={{ animationDelay: "0.12s" }} className="dp-rise mt-7 max-w-[33rem]">
            <legend className="mb-2.5 text-[15px] font-semibold text-white">Which exam are you preparing for?</legend>
            <div className="grid grid-cols-4 gap-1 rounded-2xl bg-white/[0.07] p-1.5 ring-1 ring-white/15">
              {LANDING_EXAMS.map((item) => (
                <button key={item.slug} type="button" aria-pressed={exam === item.slug}
                  onClick={() => { setExam(item.slug); trackLearningEvent("landing_exam_selection", { exam: item.slug }); }}
                  className={`min-h-12 whitespace-nowrap rounded-xl text-sm font-bold transition-colors min-[375px]:text-[15px] sm:text-base ${RING} ${exam === item.slug ? "bg-white text-ink [--focus-ring:#fff]" : "text-white hover:bg-white/10"}`}>{examLabel(item.slug)}</button>
              ))}
            </div>
          </fieldset>
          <div style={{ animationDelay: "0.18s" }} className="dp-rise mt-4 max-w-[33rem]">
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href={links.mocks} onClick={() => {
                trackLearningEvent("home_tile_click", { tile: "dp_mock_tests", exam });
                trackLearningEvent("landing_cta_click", { section: "hero", cta: "free_mock", exam });
              }} className={BTN_BLUE}>{freeMockLabel(exam)}</Link>
              <Link href={links.primary} onClick={practise} className={BTN_LINE}>{links.afcat ? links.primaryLabel : "Attempt PYQs"}</Link>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">Your first full mock is free when you sign up. PYQs need no account.</p>
            {coursesLine}
          </div>
        </div>
        <div style={{ animationDelay: "0.1s" }} className="dp-rise min-w-0">
          <ReportCard exam={exam} />
          <p className="mt-7 text-[15px] leading-relaxed text-slate-300">Built by a serving officer. <span className="font-semibold text-brass-soft">CAPF AC rank 163, IIT Kanpur, CDS written cleared four times.</span></p>
        </div>
      </div>
    </section>
  );
}
