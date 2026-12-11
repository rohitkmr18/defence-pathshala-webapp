"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";
import { FOUNDER } from "@/lib/brand";
import { LANDING_EXAMS, examLabel, examLinks, useLandingExam } from "./landing/landingExam";
import DebriefCard from "./landing/DebriefCard";
import ProtectedPortrait from "./landing/ProtectedPortrait";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400";

export default function HeroSection() {
  const [exam, setExam] = useLandingExam();
  const [motionPaused, setMotionPaused] = useState(false);
  useEffect(() => { trackLearningEvent("landing_view", { surface: "home" }); }, []);
  const links = examLinks(exam);

  function rememberUpscChoice() {
    rememberExamMode(links.nda ? "nda" : "cds");
    rememberPaperChoice(links.entryPaper);
  }
  function intent() {
    if (links.afcat) rememberExamMode("afcat");
    else rememberUpscChoice();
    trackLearningEvent("landing_practice_intent", { exam, destination: links.primary });
    trackLearningEvent("home_tile_click", { tile: links.afcat ? "afcat_exam_guide" : "decode_pyqs", exam });
    trackLearningEvent("landing_cta_click", { section: "hero", cta: links.afcat ? "afcat_exam_guide" : "decode_pyqs", exam });
  }

  return (
    <section aria-label="Exam preparation" data-motion-paused={motionPaused} className="dp-landing-hero relative isolate overflow-hidden bg-ink text-white">
      <button
        type="button"
        aria-label={motionPaused ? "Resume background motion" : "Pause background motion"}
        onClick={() => setMotionPaused((paused) => !paused)}
        className={`absolute right-2 top-1 z-10 hidden size-11 place-items-center rounded-full text-slate-300 hover:text-white motion-safe:grid sm:right-4 sm:top-3 ${focusRing}`}
      >
        <span className="grid size-7 place-items-center rounded-full border border-white/15 bg-ink/70">
          {motionPaused ? <Play aria-hidden className="size-3" /> : <Pause aria-hidden className="size-3" />}
        </span>
      </button>
      {/* Backdrop: blueprint grid, contour lines, glow */}
      <div aria-hidden className="dp-blueprint dp-fade-mask dp-hero-grid absolute -inset-8 -z-10" />
      <svg aria-hidden className="dp-contour dp-hero-contours absolute -right-40 -top-20 -z-10 h-[720px] w-[1100px] opacity-[0.12]" viewBox="0 0 1100 720" fill="none">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M ${-50 + i * 20} ${380 + i * 26} C ${220 + i * 10} ${160 + i * 30}, ${520 - i * 8} ${560 - i * 18}, ${1150} ${220 + i * 34}`} stroke="#e3c766" strokeWidth="1" />
        ))}
      </svg>
      <div aria-hidden className="absolute left-1/4 top-0 -z-10 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[130px]" />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.08fr_1fr] lg:gap-12 lg:pb-24 lg:pt-20">
        <div className="text-center lg:text-left">
          <p style={{ animationDelay: "0s" }} className="dp-rise font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-brass-soft">
            {LANDING_EXAMS.map((item) => examLabel(item.slug)).join(" · ")}
          </p>
          <h1 style={{ animationDelay: "0.06s" }} className="dp-rise mt-4 text-[2.1rem] font-black leading-[1.05] tracking-tight min-[375px]:text-[2.4rem] sm:text-6xl lg:text-[4.1rem]">
            <span className="block text-white">Every PYQ decoded.</span>
            <span className="block bg-gradient-to-r from-blue-300 via-blue-400 to-brass-soft bg-clip-text text-transparent">Every mock debriefed.</span>
          </h1>
          <p style={{ animationDelay: "0.12s" }} className="dp-rise mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
            Prepare like an officer, analyse like a commander. Free PYQ practice, UPSC-pattern mocks and a debrief after every attempt that shows where your marks leaked and exactly what to revise next.
          </p>

          <fieldset style={{ animationDelay: "0.18s" }} className="dp-rise mt-7">
            <legend className="mx-auto mb-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400 lg:mx-0">Choose your exam</legend>
            <div className={`mx-auto grid max-w-md gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 lg:mx-0 ${LANDING_EXAMS.length > 3 ? "grid-cols-2 min-[400px]:grid-cols-4" : "grid-cols-3"}`}>
              {LANDING_EXAMS.map((item) => {
                const active = exam === item.slug;
                return (
                  <button
                    key={item.slug} type="button" aria-pressed={active}
                    className={`relative min-h-11 rounded-xl px-2 py-2.5 text-sm font-bold transition-colors ${focusRing} ${active ? "text-ink" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
                    onClick={() => { setExam(item.slug); trackLearningEvent("landing_exam_selection", { exam: item.slug }); }}
                  >
                    <span aria-hidden className={`absolute inset-0 rounded-xl bg-white shadow-sm transition-all duration-300 ${active ? "scale-100 opacity-100" : "scale-90 opacity-0"}`} />
                    <span className="relative">{examLabel(item.slug)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div style={{ animationDelay: "0.24s" }} className="dp-rise mx-auto mt-5 flex max-w-md flex-col gap-2.5 sm:flex-row lg:mx-0">
            <Link href={links.primary} onClick={intent} className={`group inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 ${focusRing}`}>
              {links.afcat ? links.primaryLabel : "Attempt PYQs"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            {links.mocks ? (
              <Link href={links.mocks} onClick={() => {
                trackLearningEvent("home_tile_click", { tile: "dp_mock_tests", exam });
                trackLearningEvent("landing_cta_click", { section: "hero", cta: "dp_mock_tests", exam });
              }} className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-5 py-3 font-bold text-white transition hover:border-white/40 hover:bg-white/10 ${focusRing}`}>
                DP Mock Tests
              </Link>
            ) : (
              <span className="inline-flex min-h-12 flex-1 cursor-not-allowed items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 font-bold text-slate-400">DP Mocks Coming soon</span>
            )}
          </div>
          <ul style={{ animationDelay: "0.3s" }} className="dp-rise mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-medium text-slate-400 lg:mx-0 lg:justify-start">
            {["Daily Current Affairs", "Premium Ebooks"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden />{t}</li>
            ))}
          </ul>

          <div style={{ animationDelay: "0.36s" }} className="dp-rise mx-auto mt-8 flex max-w-md items-center gap-3 rounded-2xl border border-brass/30 bg-gradient-to-r from-brass/10 to-transparent p-3 text-left lg:mx-0">
            <ProtectedPortrait className="h-12 w-12 shrink-0 rounded-full ring-2 ring-brass/60" />
            <p className="text-xs leading-snug text-slate-300 sm:text-[13px]">
              <span className="block font-bold text-white">Built by {FOUNDER.shortName}</span>
              <span className="text-brass-soft">CAPF AC AIR 163</span> · <span className="text-brass-soft">IIT Kanpur</span> · CDS ×4
            </p>
          </div>
        </div>

        <div style={{ animationDelay: "0.2s" }} className="dp-rise">
          <DebriefCard exam={exam} />
        </div>
      </div>
    </section>
  );
}
