"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { examLinks, useLandingExam } from "./landingExam";

/** Slim bottom bar on phones once the hero has scrolled away; hidden again at the final CTA. */
export default function StickyMobileCta() {
  const [exam] = useLandingExam();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let pastHero = false, atFinal = false;
    const update = () => setShow(pastHero && !atFinal);
    const hero = document.querySelector('[aria-label="Exam preparation"]');
    const final = document.getElementById("final-cta");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === final) atFinal = e.isIntersecting;
      }
      update();
    });
    if (hero) io.observe(hero);
    if (final) io.observe(final);
    return () => io.disconnect();
  }, []);
  const links = examLinks(exam);
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/95 px-4 pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full"}`} style={{ paddingBottom: "calc(0.75rem + var(--safe-bottom))" }}>
      <Link href={links.primary} tabIndex={show ? 0 : -1} onClick={() => trackLearningEvent("landing_cta_click", { section: "sticky", cta: links.afcat ? "afcat_exam_guide" : "decode_pyqs", exam })}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 font-bold text-white">
        {links.primaryLabel} · Free <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
