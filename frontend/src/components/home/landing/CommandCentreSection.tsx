"use client";

import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { sampleAttemptFor } from "./sampleAttempt";
import { useLandingExam } from "./landingExam";
import { BAND, BTN_COAL, Heading, Lead, WRAP } from "./ui";

const TREND = [48.6, 51.2, 50.1, 54.9, 58.89];
/** The dashboard as the learner sees it: one next action, the trend, and the topics that keep costing marks. */
export default function CommandCentreSection() {
  const [exam] = useLandingExam();
  const a = sampleAttemptFor(exam);
  const weak = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy).slice(0, 3);
  const trend = TREND.map((v) => (v * a.maxMarks) / 100);
  const lo = Math.min(...trend) * 0.92, hi = Math.max(...trend) * 1.04;
  const pts = trend.map((v, i) => [6 + (i / (trend.length - 1)) * 288, 90 - ((v - lo) / (hi - lo)) * 80] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <section id="command" aria-labelledby="command-title" className={`scroll-mt-20 bg-parade text-coal ${BAND}`}>
      <div className={WRAP}>
        <Heading id="command-title" className="max-w-[12em]">A dashboard that gives orders, not just scores.</Heading>
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1.75fr_1fr] lg:gap-16">
          <div className="min-w-0 rounded-[4px] bg-coal p-5 text-ivory sm:p-10">
            <p className="text-[15px] font-medium text-khaki">Today’s next action</p>
            <p className="mt-2 font-display text-[1.9rem] leading-tight sm:text-[2.7rem]">{a.nextTopic}</p>
            <p className="mt-2 text-[15px] text-sand">{a.nextReason}</p>
            <div className="mt-9 grid items-end gap-9 sm:grid-cols-[1.35fr_1fr] sm:gap-12">
              <div>
                <p className="flex items-baseline justify-between text-[15px] font-medium text-sand">Mock score trend<span className="font-semibold tabular-nums text-ivory">+{(trend[4] - trend[0]).toFixed(2)}</span></p>
                <svg viewBox="0 0 300 100" className="mt-3 w-full overflow-visible" aria-hidden>
                  {[20, 50, 80].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} className="stroke-ivory/15" />)}
                  <path d={path} fill="none" className="stroke-khaki" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 5 : 2.5} className={i === pts.length - 1 ? "fill-ivory" : "fill-khaki"} />)}
                </svg>
                <div className="mt-2 flex justify-between text-[13px] tabular-nums text-sand">{["Mock 1", "2", "3", "4", "Mock 5"].map((l) => <span key={l}>{l}</span>)}</div>
              </div>
              <div>
                <p className="text-[15px] font-medium text-sand">Weak areas that keep coming back</p>
                <ul className="mt-3 divide-y divide-ivory/15 border-t border-ivory/15">
                  {weak.map((s) => <li key={s.subject} className="flex justify-between py-2.5 text-[15px]"><span>{s.subject}</span><span className="font-semibold tabular-nums text-khaki">{s.accuracy.toFixed(0)}%</span></li>)}
                </ul>
              </div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col">
            <Lead>Every practice session and mock feeds one place, so each day starts with the one thing most worth doing.</Lead>
            <dl className="mt-7 divide-y divide-coal/25 border-y border-coal/25">
              {[
                ["Mistakes Vault", "Every PYQ you get wrong waits here until you understand it and mark it resolved."],
                ["Any device", "Start a session or mock on your phone and finish it on a laptop."],
              ].map(([term, detail]) => <div key={term} className="py-5"><dt className="text-lg font-semibold">{term}</dt><dd className="mt-1 text-[17px] leading-relaxed text-coal/80">{detail}</dd></div>)}
            </dl>
            <Link href="/auth/login" onClick={() => trackLearningEvent("landing_cta_click", { section: "command", cta: "unlock_dashboard", exam })} className={`${BTN_COAL} mt-8 sm:self-start lg:mt-auto`}>Set up your free dashboard</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
