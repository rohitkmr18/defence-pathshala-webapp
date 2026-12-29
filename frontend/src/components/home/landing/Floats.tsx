import Link from "@/components/common/AppLink";
import { Play } from "lucide-react";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { inWords, type TopicShift } from "@/lib/topic-shift";
import { MONO, RING } from "./ui";
import css from "./home.module.css";

const FLOAT = `${css.float} rounded-2xl`;
const R = 52, ROUND = 2 * Math.PI * R;

const FREE_MOCK = "/mock-tests?exam=CDS&paper=cds-gk";

/** The offer as a gold ticket: the first full mock costs nothing, because the welcome coins cover it. */
export function FreeMockCard({ className = "" }: { className?: string }) {
  return (
    <Link href={FREE_MOCK} className={`${css.cast} group relative block ${className}`}>
      <span className={`${css.ticket} flex h-[8.6rem] items-stretch rounded-2xl`}>
        <span className="flex w-[68%] flex-col justify-center pl-5 pr-3">
          <span className={`${MONO} text-[10px] tracking-[0.16em] text-[#5c430f]`}>Full-length mock</span>
          <span className="mt-1.5 text-[1.72rem] font-black leading-[0.98] tracking-tight">First mock free</span>
          <span className="mt-2 text-xs font-bold text-[#4a370e]">{FULL_MOCK_COINS} welcome coins cover it</span>
        </span>
        <span aria-hidden className="my-4 w-px border-l-2 border-dashed border-[#5c430f]/45" />
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static render */}
      <img src="/home/coins.webp" alt="" loading="lazy" className="absolute -right-7 bottom-1 w-[9.4rem] transition-transform duration-300 group-hover:-translate-y-1" />
    </Link>
  );
}

/** The same offer at phone size. */
export function FreeMockChip({ className = "" }: { className?: string }) {
  return (
    <Link href={FREE_MOCK} className={`block drop-shadow-[0_6px_8px_rgb(0_3_12/0.45)] ${className}`}>
      <span className="dp-brass flex min-h-11 items-center gap-1.5 rounded-full py-1 pl-1.5 pr-4 text-[14px] font-black text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static render */}
        <img src="/home/coins-small.webp" alt="" width={180} height={105} loading="lazy" className="-my-3 w-14" />First mock free
      </span>
    </Link>
  );
}

const COMPUTER_DRILL = "/dashboard/practice?filter_format=v2&exam=CDS&subject=Science+%26+Technology&topic=ICT+%26+Computing";

function Papers({ counts, className = "" }: { counts: number[]; className?: string }) {
  const most = Math.max(...counts);
  return (
    <span aria-hidden className={`flex items-end gap-[3px] ${className}`}>
      {counts.map((n, i) => <span key={i} className={`flex-1 rounded-[3px] ${n > 1 ? `${css.glowbar} ${css.bar}` : n ? "bg-slate-400" : "bg-white/18"}`} style={{ height: n ? `${(n / most) * 100}%` : 3, animationDelay: `${0.5 + i * 0.06}s` }} />)}
    </span>
  );
}

/** The change most students have not noticed: a block of Computer questions that arrived in 2025 and stayed. */
export function ShiftCard({ shift, className = "" }: { shift: TopicShift; className?: string }) {
  const { recent, before } = shift;
  return (
    <Link href={COMPUTER_DRILL} className={`${css.float} ${css.rim} group block rounded-2xl p-4 text-white ${RING} ${className}`}>
      <span className={css.sheen} />
      <span className={`${MONO} flex items-center gap-2 text-[10px] tracking-[0.14em] text-brass-soft`}><span className={`${css.breathe} size-1.5 rounded-full bg-brass-soft shadow-[0_0_10px_2px_rgb(227_199_102/0.7)]`} />New in CDS Science</span>
      <span className="mt-1.5 block text-[1.2rem] font-black leading-[1.12] tracking-tight">Every CDS paper now has {recent.fewest}+ Computer questions</span>
      <Papers counts={shift.papers} className="mt-2.5 h-12" />
      <span className="mt-2 flex justify-between text-[11.5px] font-semibold text-slate-300"><span><strong className="text-white">{before.total}</strong> in {inWords(before.papers)} papers, {before.from} to {before.to}</span><span className="text-brass-soft"><strong>{recent.total}</strong> in {inWords(recent.papers)}</span></span>
    </Link>
  );
}

/** The same fact in one row on a phone. */
export function ShiftRow({ shift, className = "" }: { shift: TopicShift; className?: string }) {
  const { recent, before } = shift;
  return (
    <Link href={COMPUTER_DRILL} className={`${css.float} ${css.rim} flex items-center gap-4 rounded-2xl px-4 py-3 text-left text-white ${RING} ${className}`}>
      <span className={css.sheen} />
      <span className="min-w-0 flex-1"><span className={`${MONO} text-[9.5px] tracking-[0.12em] text-brass-soft`}>New in CDS Science</span><span className="mt-0.5 block text-[15px] font-black leading-[1.15] tracking-tight">Every CDS paper now has {recent.fewest}+ Computer questions</span><span className="mt-1 block whitespace-nowrap text-[11.5px] font-semibold tracking-tight text-slate-300">Only {before.total} in {inWords(before.papers)} papers before {recent.since}</span></span>
      <Papers counts={shift.papers} className="h-12 w-[5.4rem] shrink-0" />
    </Link>
  );
}

export function ScoreRing({ score, max, id, className = "size-20" }: { score: number; max: number; id: string; className?: string }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#f0d584" /></linearGradient></defs>
        <circle cx="60" cy="60" r={R} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="11" />
        <circle cx="60" cy="60" r={R} fill="none" stroke={`url(#${id})`} strokeWidth="11" strokeLinecap="round" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - score / max)} className={css.ring} />
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center leading-none"><span className="text-lg font-black tabular-nums">{score.toFixed(1)}</span><span className="mt-0.5 text-[10px] font-semibold text-slate-300">of {max}</span></p>
    </div>
  );
}

/** The free lesson, as the thing to press. */
export function LessonCard({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link href={href} className={`${FLOAT} ${css.rim} group flex items-center gap-3 p-2 pr-4 text-white ${RING} ${className}`}>
      <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static render */}
        <img src="/home/physics-small.webp" alt="" className="absolute inset-0 size-full object-cover" />
        <span className={`${css.goldMain} absolute inset-0 m-auto grid size-8 place-items-center rounded-full transition-transform group-hover:scale-110`}><Play aria-hidden className="size-3.5 fill-current" /></span>
      </span>
      <span className="leading-tight"><span className="block text-sm font-black">Free Physics lesson</span><span className="mt-1 block text-xs font-semibold text-slate-300">Watch now, no sign-in</span></span>
    </Link>
  );
}
