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
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        <div>
          <Reveal><Eyebrow tone="dark">Built by an officer</Eyebrow></Reveal>
          <Reveal delay={0.05}><h2 id="founder-title" className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">{FOUNDER.message.headline}</h2></Reveal>
          <Reveal delay={0.1}>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {FOUNDER.message.paragraphs.map((p) => <p key={p} className="dp-description">{p}</p>)}
              <p className="dp-description text-white">{FOUNDER.message.closing}</p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-6 flex items-center gap-3">
              <ProtectedPortrait src={FOUNDER.photoKhaki} className="size-9 shrink-0 rounded-full ring-1 ring-brass/40" position="45% 30%" />
              <div>
                <p className="font-serif text-lg italic leading-tight text-brass-soft">{FOUNDER.name}</p>
                <p className="mt-0.5 text-xs text-slate-400">Founder, Defence Pathshala</p>
              </div>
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
