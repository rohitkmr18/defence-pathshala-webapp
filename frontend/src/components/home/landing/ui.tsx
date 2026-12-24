import type { ReactNode } from "react";

/** Shared landing type and spacing, so every section reads as one page. */
export const WRAP = "mx-auto w-full max-w-[82rem] px-5 sm:px-8 lg:px-12";
export const BAND = "py-16 sm:py-24 lg:py-32";
/** The page sets --focus-ring to the text colour, so the ring shows on dark, khaki and light bands. Filled buttons name their own. */
export const RING = "focus-visible:outline-2 focus-visible:outline-offset-4";
export const BTN = `inline-flex min-h-13 items-center justify-center whitespace-nowrap rounded-[4px] px-6 text-base font-semibold transition-colors active:brightness-90 ${RING}`;
/** One filled button: khaki on dark bands, coal everywhere else. */
export const BTN_KHAKI = `${BTN} bg-khaki text-coal hover:bg-ivory [--focus-ring:var(--color-khaki)]`;
export const BTN_COAL = `${BTN} bg-coal text-ivory hover:bg-coal-2 [--focus-ring:var(--color-coal)]`;
export const BTN_LINE = `${BTN} border-2 border-current`;
export const LINK = `inline-flex min-h-11 items-center font-semibold underline decoration-current/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current ${RING}`;

export function Heading({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return <h2 id={id} className={`text-balance font-display text-[2.6rem] leading-[1.04] tracking-[-0.02em] [overflow-wrap:break-word] sm:text-[3.4rem] lg:text-[4.2rem] ${className}`}>{children}</h2>;
}

export function Lead({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`dp-description max-w-[36rem] text-[17px] leading-relaxed sm:text-lg ${className}`}>{children}</p>;
}
