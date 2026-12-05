"use client";

import { LazyMotion, MotionConfig, domAnimation, m, useInView, useReducedMotion as useMotionReducedMotion, animate } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

export { m };

const noop = () => () => {};
/**
 * Reduced-motion preference that is `false` on the server and during hydration, so server and
 * client render identical markup; the real preference applies right after hydration.
 */
export function useReducedMotion(): boolean {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const reduce = useMotionReducedMotion();
  return hydrated && reduce === true;
}

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Loads only the DOM animation feature set (smaller than the full `motion` bundle). */
export function MotionProvider({ children }: { children: ReactNode }) {
  // reducedMotion="user": framer-motion drops transform animations for people who ask for less motion.
  return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>;
}

/** Fade + small rise when the element first enters the viewport. Renders final state under reduced motion. */
export function Reveal({ children, delay = 0, y = 14, className, as = "div" }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "article" }) {
  const Comp = as === "li" ? m.li : as === "article" ? m.article : m.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.55, ease: EASE_OUT, delay }}
    >
      {children}
    </Comp>
  );
}

/** Counts up to `value` once in view. Final value is rendered on the server and under reduced motion. */
export function CountUp({ value, decimals = 0, duration = 1.2, prefix = "", suffix = "", className, locale = "en-IN" }: { value: number; decimals?: number; duration?: number; prefix?: string; suffix?: string; className?: string; locale?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const format = (n: number) => `${prefix}${n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  const [text, setText] = useState(format(value));
  const started = useRef(false);
  useEffect(() => {
    if (!inView || reduce || started.current) return;
    started.current = true;
    const controls = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setText(format(v)) });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);
  return <span ref={ref} className={className}>{text}</span>;
}

/** Mono, uppercase "ops log" eyebrow: `// 01 — INTEL`. */
export function Eyebrow({ index, children, tone = "light" }: { index?: string; children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p className={`font-mono text-[11px] font-semibold uppercase tracking-[0.22em] ${tone === "dark" ? "text-brass-soft" : "text-blue-700"}`}>
      {index && <span className={tone === "dark" ? "text-slate-400" : "text-slate-400"}>{"// "}{index} — </span>}
      {children}
    </p>
  );
}
