import type { ReactNode } from "react";

/** Shared landing type and spacing, so every section reads as one page. */
export const WRAP = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
export const BAND = "py-16 sm:py-20 lg:py-28";
/** Navy with the blueprint grid: DP's dark band. */
export const NAVY = "dp-blueprint bg-ink text-white";
/** The page sets --focus-ring to the text colour, so the ring shows on navy and light bands. Filled buttons name their own. */
export const RING = "focus-visible:outline-2 focus-visible:outline-offset-4";
export const BTN = `inline-flex min-h-13 items-center justify-center whitespace-nowrap rounded-xl px-6 text-base font-bold transition-colors active:brightness-90 ${RING}`;
/** Blue is the main button on every band. Brass marks premium mocks. */
export const BTN_BLUE = `${BTN} bg-blue-600 text-white hover:bg-blue-500 [--focus-ring:var(--color-blue-500)]`;
export const BTN_BRASS = `${BTN} border-2 border-brass-soft bg-brass-soft text-ink hover:border-white hover:bg-white [--focus-ring:var(--color-brass-soft)]`;
export const BTN_INK = `${BTN} bg-ink text-white hover:bg-ink-3 [--focus-ring:var(--color-ink)]`;
export const BTN_LINE = `${BTN} border-2 border-brass-soft/60 bg-brass-soft/10 text-white hover:border-brass-soft`;
export const LINK = `inline-flex min-h-11 items-center font-semibold underline decoration-current/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current ${RING}`;

/** The blue half of the headline is DP's signature. */
export function Heading({ id, children, accent, className = "" }: { id: string; children: ReactNode; accent?: ReactNode; className?: string }) {
  return <h2 id={id} className={`text-balance text-[2.1rem] font-black leading-[1.08] tracking-[-0.03em] [overflow-wrap:break-word] sm:text-[2.9rem] lg:text-[3.4rem] ${className}`}>{children}{accent && <> <span className="text-(--accent)">{accent}</span></>}</h2>;
}

export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`dp-description max-w-[36rem] text-[17px] leading-relaxed sm:text-lg ${className}`}>{children}</p>;
}
