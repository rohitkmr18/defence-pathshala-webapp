"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Repeat, Layers, Crosshair } from "lucide-react";
import type { HeatmapData } from "@/lib/home-insights";
import { trackLearningEvent } from "@/lib/learning-events";
import { m, useReducedMotion, Reveal, Eyebrow, CountUp } from "./motion";
import { examLinks, useLandingExam } from "./landingExam";

function cellColor(v: number, max: number) {
  if (v === 0) return "rgba(15,23,42,0.04)";
  const t = Math.min(1, v / max);
  // signal blue ramp; the hottest cells pick up a brass edge
  return `rgba(37, 99, 235, ${0.12 + t * 0.78})`;
}

export default function PyqIntelSection({ heatmaps }: { heatmaps: HeatmapData[] }) {
  const [landingExam] = useLandingExam();
  const reduce = useReducedMotion();
  // A manual tab pick holds until the hero's exam changes; then the heatmap follows the hero again.
  const [picked, setPicked] = useState<{ exam: string; forExam: string } | null>(null);
  if (heatmaps.length === 0) return null;
  const followed = heatmaps.some((h) => h.exam === landingExam) ? landingExam : heatmaps[0].exam;
  const active = picked && picked.forExam === landingExam ? picked.exam : followed;
  const setActive = (exam: string) => setPicked({ exam, forExam: landingExam });
  const data = heatmaps.find((h) => h.exam === active) ?? heatmaps[0];
  const links = examLinks(data.exam);

  return (
    <section id="pyqs" aria-labelledby="pyq-intel-title" className="relative scroll-mt-20 overflow-hidden bg-field py-20 sm:py-28">
      <div aria-hidden className="dp-blueprint-light absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="min-w-0">
            <Reveal><Eyebrow>Intel · The role of PYQs</Eyebrow></Reveal>
            <Reveal delay={0.05}>
              <h2 id="pyq-intel-title" className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">UPSC repeats itself.<br /><span className="text-blue-700">We measured how much.</span></h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="dp-description mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                Previous year questions are the closest thing to UPSC&apos;s answer key for <em>what</em> to study. Every PYQ here is tagged by subject, topic and year, so the pattern stops being a feeling and becomes a number.
              </p>
            </Reveal>

            <ul className="mt-8 space-y-3">
              {[
                { icon: Crosshair, value: data.top10Share, suffix: "%", text: <>of {data.label} questions come from just <strong className="text-ink">10 topics</strong>.</> },
                { icon: Repeat, value: data.recurringTopics, suffix: "", text: <>{data.recurringTopics === 1 ? "topic is" : "topics are"} asked in <strong className="text-ink">at least half</strong> of all papers since {data.years[0]}.</> },
                { icon: Layers, value: data.everyYearTopics, suffix: "", text: <>{data.everyYearTopics === 1 ? "topic appears" : "topics appear"} in <strong className="text-ink">every single year</strong> of the archive.</> },
              ].map(({ icon: Icon, value, suffix, text }, i) => (
                <Reveal key={i} delay={0.12 + i * 0.06} as="li">
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-brass-soft"><Icon className="h-5 w-5" aria-hidden /></span>
                    <p className="text-sm leading-snug text-slate-600 sm:text-[15px]">
                      <span className="mr-1.5 text-2xl font-black tabular-nums text-ink"><CountUp key={`${data.exam}-${i}`} value={value} suffix={suffix} /></span>{text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ul>

            <Reveal delay={0.3}>
              <div className="mt-8 grid grid-cols-3 gap-2 text-center">
                {["Learn the pattern", "Practise by topic", "Test under time"].map((step, i) => (
                  <div key={step} className="relative rounded-xl border border-slate-200 bg-white px-2 py-3">
                    <p className="font-mono text-[10px] font-semibold text-brass">0{i + 1}</p>
                    <p className="mt-0.5 text-xs font-bold text-slate-800 sm:text-sm">{step}</p>
                  </div>
                ))}
              </div>
              {links.pyqs && (
                <Link href={links.pyqs} onClick={() => trackLearningEvent("landing_cta_click", { section: "pyq_intel", cta: "decode_pyqs", exam: data.exam })}
                  className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-5 py-3 font-bold text-white transition hover:bg-ink-3">
                  Decode {data.label} PYQs <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              )}
            </Reveal>
          </div>

          <Reveal delay={0.1} className="min-w-0">
            <figure className="w-full min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_24px_60px_-30px_rgba(10,22,40,0.35)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <figcaption className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Questions per subject · per year</figcaption>
                <div role="tablist" aria-label="Exam archive" className="flex max-w-full flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
                  {heatmaps.map((h) => (
                    <button key={h.exam} role="tab" type="button" aria-selected={h.exam === data.exam} onClick={() => setActive(h.exam)}
                      className={`min-h-9 rounded-lg px-2 text-xs font-bold transition sm:px-3 ${h.exam === data.exam ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`}>
                      {h.exam === "capf" ? "CAPF AC" : h.exam.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-xs font-semibold text-slate-500 sm:hidden">Swipe the table to see more years.</p>
              <div role="region" aria-label="Scrollable questions by subject and year" tabIndex={0} className="mt-2 w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-700 sm:mt-5">
                <table className="w-full min-w-[360px] border-separate" style={{ borderSpacing: 4 }}>
                  <caption className="sr-only">{data.label} previous year questions by subject and year</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="sr-only">Subject</th>
                      {data.years.map((y) => <th key={y} scope="col" className="pb-1 text-center font-mono text-[10px] font-semibold text-slate-400">{`'${String(y).slice(2)}`}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {data.subjects.map((s, row) => (
                      <tr key={`${data.exam}-${s.subject}`}>
                        <th scope="row" className="max-w-[7.5rem] whitespace-normal break-words pr-2 text-left text-xs font-semibold text-slate-700 sm:text-[13px]">{s.subject}</th>
                        {s.counts.map((v, col) => (
                          <td key={col} className="p-0">
                            <m.div
                              title={`${s.subject} · ${data.years[col]} · ${v} questions`}
                              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.35, delay: col * 0.05 + row * 0.02 }}
                              className="flex h-8 items-center justify-center rounded-md text-[10px] font-bold tabular-nums sm:h-9"
                              style={{ background: cellColor(v, data.max), color: v / data.max > 0.55 ? "#fff" : "#334155", boxShadow: v === data.max ? "inset 0 0 0 1.5px #c9a227" : undefined }}
                            >
                              {v || ""}
                            </m.div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Most-asked topics</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {data.topTopics.map((t) => (
                    <li key={t.topic} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {t.topic} <span className="text-slate-400">· {t.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
