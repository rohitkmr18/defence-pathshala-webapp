"use client";

import { useEffect, useRef } from "react";
import css from "./home.module.css";

/** A line under the menu: the lit part is what you have read, the dim part is what is left. */
export default function ScrollLine() {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - innerHeight;
      if (line.current) line.current.style.width = `${room > 0 ? Math.min(100, (scrollY / room) * 100) : 0}%`;
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(frame); };
  }, []);
  return (
    <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-white/14">
      <span ref={line} data-read className={`${css.progress} relative block h-full w-0 rounded-r-full`}><span className="absolute -right-1 top-1/2 size-[7px] -translate-y-1/2 rounded-full bg-[#fff0c0] shadow-[0_0_12px_3px_rgb(240_200_100/0.8)]" /></span>
    </span>
  );
}
