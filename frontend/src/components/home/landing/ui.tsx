import type { ReactNode } from "react";
import css from "./home.module.css";

/** Shared landing type and spacing, so every section reads as one page. */
export const WRAP = "mx-auto w-full max-w-[80rem] px-5 sm:px-8";
/** Text on the left, the working part on the right, at the same width all the way down the page. */
export const SPLIT = "lg:grid-cols-[1fr_27rem] lg:gap-x-12 xl:grid-cols-[1fr_36.25rem] xl:gap-x-20";
export const BAND = "py-14 sm:py-24 lg:py-32";
/** The page sets --focus-ring to the text colour, so the ring shows on navy and light bands. Filled buttons name their own. */
export const RING = "focus-visible:outline-2 focus-visible:outline-offset-4";
export const BTN = `inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-xl px-7 text-[17px] font-[650] tracking-[-0.01em] transition-colors active:brightness-90 ${RING}`;
/** Blue is the one filled button, on every band. */
export const BTN_BLUE = `${BTN} bg-blue-700 text-white hover:bg-blue-800 [--focus-ring:var(--color-blue-500)]`;
export const LINK = `inline-flex min-h-11 items-center font-semibold underline decoration-current/40 decoration-[1.5px] underline-offset-[6px] transition-colors hover:decoration-current ${RING}`;

export function Heading({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <h2 id={id} className={`text-balance text-[2.35rem] font-[560] leading-[1.04] tracking-[-0.042em] [overflow-wrap:break-word] sm:text-[3.4rem] lg:text-[4.4rem] lg:leading-none ${className}`}>{children}</h2>;
}

export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`max-w-[34rem] text-pretty text-[17px] leading-relaxed sm:text-xl sm:leading-relaxed ${className}`}>{children}</p>;
}

/** Small exam switch for one section. It changes what that section shows and nothing else. */
export function ExamTabs({ label, exams, active, onPick, dark = false }: { label: string; exams: { slug: string; label: string }[]; active: string; onPick: (slug: string) => void; dark?: boolean }) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex max-w-full gap-1 rounded-xl p-1 ${dark ? css.pane : "bg-slate-200/70"}`}>
      {exams.map((e) => (
        <button key={e.slug} role="tab" type="button" aria-selected={e.slug === active} onClick={() => onPick(e.slug)}
          className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-[15px] font-[650] transition-colors min-[375px]:px-3.5 sm:px-5 ${RING} ${e.slug === active ? "bg-white text-ink shadow-[0_1px_2px_rgb(10_22_40/0.18)]" : dark ? "text-white hover:bg-white/10" : "text-ink/80 hover:text-ink"}`}>{e.label}</button>
      ))}
    </div>
  );
}
