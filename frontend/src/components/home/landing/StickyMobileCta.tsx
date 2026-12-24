"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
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
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/95 px-4 pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full"}`} style={{ paddingBottom: "calc(0.75rem + var(--safe-bottom))" }}>
      <Link href={links.mocks} tabIndex={show ? 0 : -1} onClick={() => trackLearningEvent("landing_cta_click", { section: "sticky", cta: "premium_mocks", exam })}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brass-soft font-semibold text-ink">
        Attempt Premium Mocks <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
