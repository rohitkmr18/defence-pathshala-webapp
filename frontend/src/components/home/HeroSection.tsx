"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";
import { FOUNDER } from "@/lib/brand";
import type { HomeProof } from "@/lib/home-insights";
import { LANDING_EXAMS, examLabel, examLinks, useLandingExam } from "./landing/landingExam";
import DebriefCard from "./landing/DebriefCard";
import ProtectedPortrait from "./landing/ProtectedPortrait";
import ProofStrip from "./landing/ProofStrip";
import { BTN, BTN_BLUE, RING, WRAP } from "./landing/ui";

export default function HeroSection({ proof, courses }: { proof: HomeProof | null; courses: { href: string; price: string } | null }) {
  const [exam, setExam] = useLandingExam();
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);
  const links = examLinks(exam);

  function intent() {
    if (links.afcat) rememberExamMode("afcat");
    else {
      rememberExamMode(links.nda ? "nda" : "cds");
      rememberPaperChoice(links.entryPaper);
    }
    const cta = links.afcat ? "afcat_exam_guide" : "decode_pyqs";
    trackLearningEvent("landing_practice_intent", { exam, destination: links.primary });
    trackLearningEvent("home_tile_click", { tile: cta, exam });
    trackLearningEvent("landing_cta_click", { section: "hero", cta, exam });
  }

  return (
    <section aria-label="Exam preparation" className="dp-landing-hero relative isolate overflow-hidden bg-ink text-white">
      {/* Still backdrop: map contours and one soft light. Nothing loops, so nothing needs a pause button. */}
      <svg aria-hidden className="absolute -right-40 top-0 -z-10 h-[720px] w-[1100px] opacity-[0.13]" viewBox="0 0 1100 720" fill="none">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M ${-50 + i * 20} ${360 + i * 26} C ${220 + i * 10} ${140 + i * 30}, ${520 - i * 8} ${540 - i * 18}, 1150 ${200 + i * 34}`} stroke="#e3c766" />
        ))}
      </svg>
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(60rem_34rem_at_78%_30%,#17386b_0%,transparent_70%)]" />

      <div className={`${WRAP} grid items-center gap-10 pb-12 pt-9 sm:pb-16 sm:pt-16 lg:grid-cols-[1.12fr_1fr] lg:gap-16 lg:pt-14`}>
        <div className="min-w-0">
          {courses && (
            <Link href={courses.href} onClick={() => trackLearningEvent("landing_cta_click", { section: "hero", cta: "courses_pill", exam })}
              className={`dp-rise group mb-6 inline-flex min-h-9 max-w-full items-center gap-2.5 rounded-full border border-brass/40 bg-brass/10 py-1 pl-1.5 pr-3.5 text-[13px] font-medium text-slate-100 transition-colors hover:border-brass-soft/70 hover:bg-brass/20 ${RING}`}>
              <span className="rounded-full bg-brass-soft px-2 py-0.5 text-[11px] font-semibold text-ink">New</span>
              <span className="truncate">Science courses, {courses.price}<span className="hidden min-[375px]:inline">. First lesson free</span></span>
              <ArrowRight aria-hidden className="size-3.5 shrink-0 text-brass-soft transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          <h1 style={{ animationDelay: "0.05s" }} className="dp-rise text-[2.55rem] font-semibold leading-[1] tracking-[-0.045em] min-[375px]:text-[2.85rem] sm:text-7xl lg:text-[4.4rem] xl:text-[4.9rem]">
            <span className="block text-white">Every PYQ decoded.</span>
            <span className="block text-brass-soft">Every mock debriefed.</span>
          </h1>
          <p style={{ animationDelay: "0.1s" }} className="dp-description dp-rise mt-5 max-w-[33rem] text-base leading-relaxed text-slate-300 sm:mt-6 sm:text-lg">
            Prepare like an officer, analyse like a commander. Practise real UPSC questions, sit full mocks and know exactly what to revise next.
          </p>

          <fieldset style={{ animationDelay: "0.15s" }} className="dp-rise mt-7 sm:mt-8">
            <legend className="sr-only">Choose your exam</legend>
            <div className="grid max-w-[29rem] gap-1 rounded-2xl bg-white/[0.07] p-1 ring-1 ring-white/10" style={{ gridTemplateColumns: `repeat(${LANDING_EXAMS.length}, minmax(0, 1fr))` }}>
              {LANDING_EXAMS.map((item) => {
                const active = exam === item.slug;
                return (
                  <button key={item.slug} type="button" aria-pressed={active}
                    className={`min-h-11 whitespace-nowrap rounded-xl px-1 text-[13px] font-semibold transition-colors sm:text-sm ${RING} ${active ? "bg-white text-ink" : "text-slate-300 hover:text-white"}`}
                    onClick={() => { setExam(item.slug); trackLearningEvent("landing_exam_selection", { exam: item.slug }); }}>
                    {examLabel(item.slug)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div style={{ animationDelay: "0.2s" }} className="dp-rise mt-3 flex max-w-[29rem] flex-col gap-2.5 sm:flex-row">
            <Link href={links.primary} onClick={intent} className={`${BTN_BLUE} flex-1`}>
              {links.afcat ? links.primaryLabel : "Attempt PYQs"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href={links.mocks} onClick={() => {
                trackLearningEvent("home_tile_click", { tile: "dp_mock_tests", exam });
                trackLearningEvent("landing_cta_click", { section: "hero", cta: "dp_mock_tests", exam });
              }} className={`${BTN} flex-1 border-2 border-brass/60 bg-brass/10 text-white hover:border-brass-soft hover:bg-brass/20`}>
              {links.nda ? links.mockLabel : "Premium Mock Tests"}
            </Link>
          </div>
          <p style={{ animationDelay: "0.25s" }} className="dp-rise mt-3.5 max-w-[29rem] text-[13px] leading-relaxed text-slate-400">
            PYQs are free, with no sign-up. Your first full mock is free when you sign up.
          </p>

          <div style={{ animationDelay: "0.3s" }} className="dp-rise mt-7 flex items-center gap-3 sm:mt-9">
            <ProtectedPortrait src="/images/rohit-kumar-thumb.webp" position="50% 50%" className="size-11 shrink-0 rounded-full ring-2 ring-brass/60" />
            <p className="text-[13px] leading-snug text-slate-300">
              <span className="block font-semibold text-white">Built by {FOUNDER.shortName}, a serving officer</span>
              CAPF AC AIR 163 · IIT Kanpur · CDS ×4
            </p>
          </div>
        </div>

        <div style={{ animationDelay: "0.15s" }} className="dp-rise min-w-0"><DebriefCard exam={exam} /></div>
      </div>
      <ProofStrip proof={proof} />
    </section>
  );
}
