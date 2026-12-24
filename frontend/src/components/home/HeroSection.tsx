"use client";

import { useEffect } from "react";
import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLinks, useLandingExam } from "./landing/landingExam";
import { freeMockLabel, rememberIntent } from "./landing/examIntent";
import MeritBoard from "./landing/MeritBoard";
import { BTN_KHAKI, BTN_LINE, LINK, WRAP } from "./landing/ui";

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
    <Link href={courses.href} onClick={() => trackLearningEvent("landing_cta_click", { section: "hero", cta: "courses_line", exam })} className={`${LINK} text-[15px] text-khaki`}>Science courses, {courses.price} each. First lesson free.</Link>
  );

  return (
    <section aria-label="Exam preparation" className="bg-coal text-ivory">
      <div className={`${WRAP} grid gap-8 pb-0 pt-5 sm:pb-16 sm:pt-12 lg:min-h-[min(calc(100svh-4.5rem),54rem)] lg:grid-cols-[1.06fr_1fr] lg:gap-20 lg:pb-14 lg:pt-10`}>
        <div className="flex min-w-0 flex-col">
          <h1 className="dp-rise text-balance font-display text-[3.05rem] leading-[1] tracking-[-0.022em] [overflow-wrap:break-word] min-[375px]:text-[3.4rem] sm:text-[4.8rem] xl:text-[6rem]">Put your name on the merit list.</h1>
          <p style={{ animationDelay: "0.06s" }} className="dp-description dp-rise mt-4 max-w-[34rem] text-[17px] leading-relaxed text-sand sm:mt-7 sm:text-xl sm:leading-relaxed">
            Real UPSC questions, full mocks and a report that shows which marks to win back. Built by an officer who made the list.
          </p>
          <div style={{ animationDelay: "0.12s" }} className="dp-rise mt-6 sm:mt-8 lg:mt-auto lg:pt-10">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={links.mocks} onClick={() => {
                trackLearningEvent("home_tile_click", { tile: "dp_mock_tests", exam });
                trackLearningEvent("landing_cta_click", { section: "hero", cta: "free_mock", exam });
              }} className={BTN_KHAKI}>{freeMockLabel(exam)}</Link>
              <Link href={links.primary} onClick={practise} className={`${BTN_LINE} border-khaki/70 hover:border-khaki hover:text-khaki`}>{links.afcat ? links.primaryLabel : "Attempt PYQs"}</Link>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-sand">Your first full mock is free when you sign up. PYQs need no account.</p>
            {courses && <div className="mt-1 max-sm:hidden">{coursesLine}</div>}
          </div>
        </div>
        <div style={{ animationDelay: "0.1s" }} className="dp-rise min-w-0 lg:grid"><MeritBoard exam={exam} onExam={setExam} /></div>
        {/* On phones the board comes first, so it shows on the opening screen. */}
        {courses && <div className="-mt-5 pb-5 sm:hidden">{coursesLine}</div>}
      </div>
    </section>
  );
}
