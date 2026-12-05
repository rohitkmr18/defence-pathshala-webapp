"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { rememberExamMode, rememberPaperChoice } from "@/lib/learner-mode";
import { FOUNDER } from "@/lib/brand";
import { HOME_FAQS } from "./homeFaqs";
import { Eyebrow, Reveal } from "./landing/motion";
import { examLabel, examLinks, useLandingExam } from "./landing/landingExam";

export default function ObjectionAndFinalCtaSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [exam] = useLandingExam();
  const links = examLinks(exam);
  const remember = () => {
    if (links.afcat) rememberExamMode("afcat");
    else { rememberExamMode(links.nda ? "nda" : "cds"); rememberPaperChoice(links.entryPaper); }
  };

  return (
    <>
      <section aria-labelledby="faq-title" className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal><Eyebrow>Questions</Eyebrow></Reveal>
            <Reveal delay={0.05}><h2 id="faq-title" className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">Defence Exam Preparation FAQs</h2></Reveal>
            <Reveal delay={0.1}><p className="mt-4 text-base text-slate-600">Answers about CDS, CAPF AC, NDA and AFCAT preparation on Defence Pathshala.</p></Reveal>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {HOME_FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question}>
                  <button type="button" onClick={() => setOpenFaq((prev) => (prev === index ? null : index))} aria-expanded={isOpen} aria-controls={`home-faq-${index}`}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-bold text-ink transition hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-lg">
                    <span>{faq.question}</span>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen ? "rotate-45 border-ink bg-ink text-brass-soft" : "border-slate-200 text-slate-500"}`}><Plus className="h-4 w-4" aria-hidden /></span>
                  </button>
                  {/* Closed answers stay in the HTML (hidden) so crawlers and AI answer engines can read them. */}
                  <div id={`home-faq-${index}`} hidden={!isOpen} className="pb-5 pr-12 text-sm leading-relaxed text-slate-600 sm:text-base">{faq.answer}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="final-cta" aria-labelledby="final-cta-title" className="relative overflow-hidden bg-ink py-20 text-white sm:py-28">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0" />
        <div aria-hidden className="absolute left-1/2 top-0 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-blue-600/25 blur-[120px]" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Reveal><Eyebrow tone="dark">Your next mission</Eyebrow></Reveal>
          <Reveal delay={0.05}><h2 id="final-cta-title" className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-6xl">Your next mock deserves a <span className="bg-gradient-to-r from-blue-300 to-brass-soft bg-clip-text text-transparent">debrief.</span></h2></Reveal>
          <Reveal delay={0.1}><p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">Start decoding {examLabel(exam)} PYQs today. Sign in when you want your analysis saved and your dashboard switched on.</p></Reveal>
          <Reveal delay={0.15}>
            <div className="mx-auto mt-9 flex max-w-md flex-col gap-3 sm:flex-row">
              <Link href={links.primary} onClick={() => { remember(); trackLearningEvent("landing_cta_click", { section: "final", cta: links.afcat ? "afcat_exam_guide" : "decode_pyqs", exam }); }}
                className="group inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-xl shadow-blue-600/30 transition hover:bg-blue-500">
                {links.primaryLabel}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              {links.mocks && (
                <Link href={links.mocks} onClick={() => trackLearningEvent("landing_cta_click", { section: "final", cta: "dp_mock_tests", exam })}
                  className="inline-flex min-h-13 flex-1 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 font-bold text-white transition hover:bg-white/10">
                  DP Mock Tests
                </Link>
              )}
            </div>
          </Reveal>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs font-medium text-slate-400">
            {["Free", "No sign-up to start", "Built by a serving officer"].map((t) => <li key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden />{t}</li>)}
          </ul>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">{FOUNDER.name} · {FOUNDER.line}</p>
        </div>
      </section>
    </>
  );
}
