import { BadgeCheck, Cpu, FileCheck2, GitMerge, ShieldAlert } from "lucide-react";
import { Reveal, Eyebrow } from "./motion";

const STEPS = [
  { icon: FileCheck2, title: "Official UPSC key", text: "Wherever UPSC has released its answer key, that key is the answer. No exceptions." },
  { icon: Cpu, title: "Independent solve", text: "Where it hasn't, every question is solved independently by advanced AI models." },
  { icon: GitMerge, title: "Cross-checked", text: "Those answers are matched against the other published answer keys." },
  { icon: BadgeCheck, title: "Founder review", text: "Every disagreement is reviewed and settled personally by the founder." },
];

export default function VerificationSection() {
  return (
    <section aria-labelledby="verify-title" className="relative bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal><Eyebrow>Authenticity</Eyebrow></Reveal>
          <Reveal delay={0.05}><h2 id="verify-title" className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">Every answer, verified like evidence.</h2></Reveal>
          <Reveal delay={0.1}><p className="dp-description mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">A wrong answer key costs you twice: the mark, and the confidence. So no answer reaches you without a chain of checks.</p></Reveal>
        </div>

        <ol className="relative mt-14 grid gap-6 md:grid-cols-4 md:gap-4">
          <span aria-hidden className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent md:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.title} as="li" delay={i * 0.1} className="relative text-center">
              <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brass/40 bg-ink text-brass-soft shadow-lg"><s.icon className="h-6 w-6" aria-hidden /></span>
              <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Check 0{i + 1}</p>
              <h3 className="mt-1 text-lg font-black text-ink">{s.title}</h3>
              <p className="dp-description mx-auto mt-2 max-w-[16rem] text-sm leading-relaxed text-slate-600">{s.text}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.2}>
          <div className="mx-auto mt-12 flex max-w-3xl items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <p className="dp-description text-sm leading-relaxed text-amber-900"><strong>Questions UPSC cancelled are never scored as official PYQs.</strong> They are left out of full-paper practice, and some are corrected and offered as clearly labelled DP-adapted questions.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
