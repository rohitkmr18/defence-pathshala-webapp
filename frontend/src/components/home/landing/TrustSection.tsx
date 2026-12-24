import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FOUNDER } from "@/lib/brand";
import ProtectedPortrait from "./ProtectedPortrait";
import { BAND, Heading, RING, WRAP } from "./ui";

const CHECKS = [
  { title: "Official UPSC key", text: "Where UPSC has released its key, that key is the answer." },
  { title: "Independent solve", text: "Where it hasn’t, advanced AI models solve every question independently." },
  { title: "Cross-check", text: "Those answers are matched against other published keys." },
  { title: "Founder review", text: "Rohit settles every disagreement personally." },
];

/** Who built it and how answers are checked: the two reasons to trust the site, side by side. */
export default function TrustSection() {
  return (
    <section id="founder" aria-labelledby="founder-title" className={`scroll-mt-20 bg-ink text-white ${BAND}`}>
      <div className={WRAP}>
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-12 lg:gap-20">
          <ProtectedPortrait src="/images/rohit-kumar-khaki-760.webp" position="50% 18%" className="aspect-[5/4] w-full rounded-3xl md:aspect-[4/5]" />
          <div className="min-w-0">
            <Heading id="founder-title">{FOUNDER.message.headline}</Heading>
            <div className="mt-6 max-w-[38rem] space-y-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              <p className="dp-description">{FOUNDER.message.paragraphs[0]}</p>
              <p className="dp-description text-white">{FOUNDER.message.closing}</p>
            </div>
            <p className="mt-6 font-semibold">{FOUNDER.name}<span className="font-normal text-slate-400">, founder</span></p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5">
              {FOUNDER.credentials.map((c) => (
                <li key={c.label}><p className="text-lg font-semibold tracking-[-0.02em] text-brass-soft">{c.label}</p><p className="text-[13px] text-slate-400">{c.detail}</p></li>
              ))}
            </ul>
            <Link href="/about" className={`group mt-5 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-white hover:text-brass-soft ${RING}`}>Read the full story<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-10 sm:mt-20 sm:pt-14">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">Every answer, verified like evidence.</h2>
          <ol className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="flex gap-3.5 lg:block">
                <span className="text-lg font-semibold tabular-nums text-brass-soft">{i + 1}</span>
                <div className="lg:mt-1"><h3 className="text-lg font-semibold tracking-[-0.02em]">{c.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-slate-300">{c.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-7 max-w-3xl text-sm leading-relaxed text-slate-400">Questions UPSC cancelled are never scored as official PYQs. Some are corrected and offered as clearly labelled DP-adapted questions.</p>
        </div>
      </div>
    </section>
  );
}
