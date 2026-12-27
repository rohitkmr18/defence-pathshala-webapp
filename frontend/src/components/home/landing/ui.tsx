import type { ReactNode } from "react";
import css from "./home.module.css";

/** Shared landing type and spacing, so every section reads as one page. */
export const WRAP = "mx-auto w-full max-w-[79rem] px-4 sm:px-6";
export const BAND = "py-10 sm:py-16 lg:py-24";
/** The page sets --focus-ring to the text colour, so the ring shows on navy and light bands. Filled buttons name their own. */
export const RING = "focus-visible:outline-2 focus-visible:outline-offset-4";
export const BTN = `inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 font-bold transition-colors ${RING}`;
export const BTN_BLUE = `${BTN} bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 [--focus-ring:var(--color-blue-500)]`;
export const BTN_INK = `${BTN} bg-ink text-white hover:bg-ink-3`;
export const BTN_BRASS = `${BTN} ${css.goldMain}`;
/** Navy with a brass edge: the second button beside a blue one. */
export const BTN_EDGE = `${BTN} ${css.goldBtn} text-white`;
/** On navy where several equal choices sit side by side. */
export const BTN_PAPER = `${BTN} bg-white text-ink hover:bg-brass-soft`;
export const LINK = `inline-flex min-h-11 items-center gap-1.5 font-bold underline decoration-current/40 decoration-[1.5px] underline-offset-[6px] transition-colors hover:decoration-current ${RING}`;
export const CARD = "rounded-2xl border border-slate-200 bg-white shadow-sm";
export const MONO = "font-mono font-semibold uppercase";

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p className={`${MONO} text-[11px] tracking-[0.22em] ${dark ? "text-brass-soft" : "text-blue-700"}`}>{children}</p>;
}

export function Heading({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <h2 id={id} className={`${css.lift} mt-4 text-balance text-3xl font-black leading-[1.12] tracking-tight [overflow-wrap:break-word] min-[375px]:text-[2.1rem] sm:text-5xl sm:leading-[1.1] ${className}`}>{children}</h2>;
}
/** The second half of a heading, in signal blue on light bands and blue running to brass on navy. */
export const Accent = ({ children, dark = false }: { children: ReactNode; dark?: boolean }) => <span className={dark ? "text-brass-soft" : "text-blue-700"}>{children}</span>;

export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`mt-4 max-w-xl text-pretty text-base leading-relaxed sm:text-lg ${className}`}>{children}</p>;
}

/** Engineering paper behind a navy band, with one blue light. */
export function Blueprint({ glow = "-right-32 top-10" }: { glow?: string }) {
  return <><div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0" /><div aria-hidden className={`absolute ${glow} h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]`} /></>;
}

/** A product window: title bar, navy glass and two brass corner ticks. */
export function Window({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className="pointer-events-none absolute -left-2 -top-2 size-5 border-l-2 border-t-2 border-brass/70" />
      <span aria-hidden className="pointer-events-none absolute -bottom-2 -right-2 size-5 border-b-2 border-r-2 border-brass/70" />
      <div className={`${css.window} flex h-full flex-col overflow-hidden rounded-2xl text-white`}>
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <span aria-hidden className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-white/15" />)}</span>
          <p className={`${MONO} truncate text-[10px] tracking-[0.16em] text-slate-300 sm:tracking-[0.2em]`}>{title}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Brass icon on a navy square, the mark every tool and check carries. */
export const Badge = ({ children, className = "size-11" }: { children: ReactNode; className?: string }) => <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-xl bg-ink text-brass-soft ${className}`}>{children}</span>;

/** Small exam switch for one section. It changes what that section shows and nothing else. */
export function ExamTabs({ label, exams, active, onPick, dark = false }: { label: string; exams: { slug: string; label: string }[]; active: string; onPick: (slug: string) => void; dark?: boolean }) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex max-w-full gap-1 rounded-xl p-1 ${dark ? css.pane : "bg-slate-100"}`}>
      {exams.map((e) => (
        <button key={e.slug} role="tab" type="button" aria-selected={e.slug === active} onClick={() => onPick(e.slug)}
          className={`min-h-11 cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-bold transition-colors sm:px-4 ${RING} ${e.slug === active ? "bg-white text-ink shadow-sm" : dark ? "text-slate-300 hover:bg-white/5 hover:text-white" : "text-slate-600 hover:text-ink"}`}>{e.label}</button>
      ))}
    </div>
  );
}
