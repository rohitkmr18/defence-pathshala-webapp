"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DPLogo from "@/components/common/DPLogo";
import HomeNavMenu from "../HomeNavMenu";
import { examLinks, useLandingExam } from "./landingExam";
import { RING, WRAP } from "./ui";
import { trackLearningEvent } from "@/lib/learning-events";

export default function LandingNav({ coursesHref }: { coursesHref: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [exam] = useLandingExam();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [
    { href: "#pyqs", label: "PYQs" },
    { href: "/mock-tests", label: "Mock tests" },
    ...(coursesHref ? [{ href: coursesHref, label: "Courses" }] : []),
    { href: "/current-affairs", label: "Current affairs" },
    { href: "/about", label: "About" },
  ];
  return (
    <nav aria-label="Primary" className={`sticky top-0 z-50 border-b bg-ink transition-colors duration-300 ${scrolled ? "border-white/20" : "border-transparent"}`}>
      <div className={`${WRAP} flex items-center justify-between gap-2 py-3 sm:gap-4`}>
        <Link href="/" className={`flex items-center gap-2 rounded-xl text-white sm:gap-2.5 ${RING}`}>
          <span className="rounded-lg bg-white p-1"><DPLogo className="h-6 w-auto sm:h-7" /></span>
          <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-white min-[360px]:text-[15px] sm:text-base">Defence Pathshala</span>
        </Link>
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} className={`rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white ${RING}`}>{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/auth/login" className={`inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-white transition-colors hover:text-brass-soft sm:px-3 ${RING}`}>Login</Link>
          <Link href={examLinks(exam).primary} onClick={() => trackLearningEvent("landing_cta_click", { section: "nav", cta: "start_free", exam })}
            className={`hidden min-h-11 items-center rounded-xl bg-brass-soft px-4 text-sm font-bold text-ink transition-colors hover:bg-white [--focus-ring:var(--color-brass-soft)] sm:inline-flex ${RING}`}>Start free</Link>
          <HomeNavMenu dark coursesHref={coursesHref} />
        </div>
      </div>
    </nav>
  );
}
