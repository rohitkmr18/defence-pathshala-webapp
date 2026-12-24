"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { trackLearningEvent } from "@/lib/learning-events";
import { freeMockLabel } from "./examIntent";
import { examLinks, useLandingExam } from "./landingExam";

/** Slim bottom bar on phones once the hero has scrolled away. It steps aside for the courses, which have their own buttons, and at the final CTA. */
export default function StickyMobileCta() {
  const [exam] = useLandingExam();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let pastHero = false;
    const busy = new Set<Element>();
    const update = () => setShow(pastHero && busy.size === 0);
    const hero = document.querySelector('[aria-label="Exam preparation"]');
    const quiet = ["courses", "final-cta"].map((id) => document.getElementById(id)).filter((el) => el !== null);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        else if (e.isIntersecting) busy.add(e.target);
        else busy.delete(e.target);
      }
      update();
    });
    if (hero) io.observe(hero);
    quiet.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const links = examLinks(exam);
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/20 bg-ink px-4 pt-3 motion-safe:transition-transform motion-safe:duration-300 lg:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full"}`} style={{ paddingBottom: "calc(0.75rem + var(--safe-bottom))" }}>
      <Link href={links.mocks} tabIndex={show ? 0 : -1} onClick={() => trackLearningEvent("landing_cta_click", { section: "sticky", cta: "free_mock", exam })}
        className="flex min-h-12 items-center justify-center gap-2 rounded-3xl bg-blue-600 font-bold text-white [--focus-ring:var(--color-blue-500)] active:bg-blue-500">
        {freeMockLabel(exam)}
      </Link>
    </div>
  );
}
