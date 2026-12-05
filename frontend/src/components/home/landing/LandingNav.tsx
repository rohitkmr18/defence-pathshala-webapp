"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DPLogo from "@/components/common/DPLogo";
import HomeNavMenu from "../HomeNavMenu";
import { examLinks, useLandingExam } from "./landingExam";
import { trackLearningEvent } from "@/lib/learning-events";

const LINKS = [
  { href: "#pyqs", label: "PYQs" },
  { href: "#loop", label: "Method" },
  { href: "#debrief", label: "Debrief" },
  { href: "#command", label: "Dashboard" },
  { href: "/current-affairs", label: "Current Affairs" },
  { href: "/about", label: "About" },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [exam] = useLandingExam();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav aria-label="Primary" className={`sticky top-0 z-50 border-b transition-colors duration-300 ${scrolled ? "border-white/10 bg-ink/95 backdrop-blur-xl" : "border-transparent bg-ink"}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="rounded-lg bg-white p-1"><DPLogo className="h-7 w-auto transition-transform group-hover:scale-105" /></span>
          <span className="text-base font-bold tracking-tight text-white">Defence Pathshala</span>
        </Link>
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}><Link href={l.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white">{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link href="/auth/login" className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-200 transition hover:text-white">Login</Link>
          <Link href={examLinks(exam).practice} onClick={() => trackLearningEvent("landing_cta_click", { section: "nav", cta: "start_free", exam })}
            className="hidden min-h-11 items-center rounded-xl bg-brass px-4 text-sm font-bold text-ink transition hover:bg-brass-soft sm:inline-flex">Start free</Link>
          <HomeNavMenu />
        </div>
      </div>
    </nav>
  );
}
