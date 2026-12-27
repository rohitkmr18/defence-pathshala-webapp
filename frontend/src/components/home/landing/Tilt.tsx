"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import css from "./home.module.css";

/** Turns its children a few degrees towards the pointer. Touch screens and reduced motion keep the resting angle. */
export default function Tilt({ children, className = "", rest = [0, 0], reach = 5 }: { children: ReactNode; className?: string; rest?: [number, number]; reach?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [restX, restY] = rest;
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(hover: hover) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const x = (e.clientX / innerWidth - 0.5) * 2, y = (e.clientY / innerHeight - 0.5) * 2;
        el.style.setProperty("--turn", `rotateX(${restX - y * reach * 0.6}deg) rotateY(${restY + x * reach}deg)`);
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, [restX, restY, reach]);
  return <div className={`${css.stage3d} ${className}`}><div ref={ref} className={`${css.tilt} relative`} style={{ "--turn": `rotateX(${restX}deg) rotateY(${restY}deg)` } as CSSProperties}>{children}</div></div>;
}
