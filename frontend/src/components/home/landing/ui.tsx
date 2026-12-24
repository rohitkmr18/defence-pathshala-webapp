import type { ReactNode } from "react";

/** Shared landing type and spacing, so every section reads as one page. */
export const WRAP = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
export const BAND = "py-14 sm:py-24";
export const RING = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500";
/** Blue is the free path (PYQs). Brass is the premium path (mocks and courses). */
export const BTN = `group inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-[15px] font-semibold transition-colors ${RING}`;
export const BTN_BLUE = `${BTN} bg-blue-600 text-white hover:bg-blue-500`;
export const BTN_BRASS = `${BTN} bg-brass-soft text-ink hover:bg-white`;
export const BTN_INK = `${BTN} bg-ink text-white hover:bg-ink-3`;

export function Heading({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <h2 id={id} className={`text-balance text-[2.1rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem] ${className}`}>{children}</h2>;
}

export function Lead({ children, dark = false, className = "" }: { children: ReactNode; dark?: boolean; className?: string }) {
  return <p className={`dp-description max-w-[34rem] text-base leading-relaxed sm:text-lg ${dark ? "text-slate-300" : "text-slate-600"} ${className}`}>{children}</p>;
}
