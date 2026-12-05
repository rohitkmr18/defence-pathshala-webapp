import Link from "next/link";
import { ArrowRight, Award, GraduationCap, Target } from "lucide-react";
import { FOUNDER } from "@/lib/brand";
import { Reveal, Eyebrow } from "./motion";
import ProtectedPortrait from "./ProtectedPortrait";

const ICONS = [GraduationCap, Award, Target];

export default function FounderSection() {
  return (
    <section id="founder" aria-labelledby="founder-title" className="relative scroll-mt-20 overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal>
          <div className="relative mx-auto max-w-sm">
            <span aria-hidden className="absolute -inset-3 rounded-[2rem] border border-brass/40" />
            <span aria-hidden className="absolute -left-5 -top-5 h-8 w-8 border-l-2 border-t-2 border-brass" />
            <span aria-hidden className="absolute -bottom-5 -right-5 h-8 w-8 border-b-2 border-r-2 border-brass" />
            <ProtectedPortrait src={FOUNDER.photoKhaki} className="aspect-[4/5] w-full rounded-[1.5rem] shadow-2xl ring-1 ring-white/10" position="45% 30%" />
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-brass/50 bg-ink px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brass-soft shadow-lg">Founder · Defence Pathshala</div>
          </div>
        </Reveal>

        <div>
          <Reveal><Eyebrow tone="dark">Built by an officer</Eyebrow></Reveal>
          <Reveal delay={0.05}><h2 id="founder-title" className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">I built the system I wish I had.</h2></Reveal>
          <Reveal delay={0.1}>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              <p>I prepared for these exams the way most aspirants do: piles of past papers, guesswork about what really mattered, and mock scores that told me how I did but never why.</p>
              <p>IIT Kanpur taught me to trust data over instinct. Service in uniform taught me that preparation is a drill, run with discipline and reviewed honestly after every attempt. Defence Pathshala brings the two together: every PYQ decoded, every mock debriefed, every next step made clear.</p>
              <p className="text-white">It is free, because the next officer should not need coaching fees to prepare like one.</p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-6">
              <p className="font-serif text-3xl italic tracking-tight text-brass-soft" aria-hidden>Rohit Kumar</p>
              <p className="mt-1 text-sm text-slate-400">{FOUNDER.name} · Founder, Defence Pathshala</p>
            </div>
          </Reveal>

          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {FOUNDER.credentials.map((c, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={c.label} as="li" delay={0.2 + i * 0.06}>
                  <div className="flex h-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brass/15 text-brass-soft ring-1 ring-brass/30"><Icon className="h-4.5 w-4.5" aria-hidden /></span>
                    <div className="min-w-0"><p className="truncate text-sm font-black text-white">{c.label}</p><p className="truncate text-[11px] text-slate-400">{c.detail}</p></div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
          <Reveal delay={0.4}>
            <Link href="/about" className="group mt-8 inline-flex min-h-11 items-center gap-2 font-bold text-brass-soft hover:text-brass">Read the full story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
