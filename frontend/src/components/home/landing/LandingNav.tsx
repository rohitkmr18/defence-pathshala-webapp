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
    <nav aria-label="Primary" className={`sticky top-0 z-50 border-b bg-coal transition-colors duration-300 ${scrolled ? "border-ivory/20" : "border-transparent"}`}>
      <div className={`${WRAP} flex items-center justify-between gap-2 py-3 sm:gap-4`}>
        <Link href="/" className={`flex items-center gap-2 rounded-[4px] text-ivory sm:gap-2.5 ${RING}`}>
          <DPLogo className="h-7 w-auto" color="var(--color-ivory)" />
          <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-ivory min-[360px]:text-[15px] sm:text-base">Defence Pathshala</span>
        </Link>
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} className={`rounded-lg px-3 py-2 text-sm font-medium text-sand transition-colors hover:text-ivory ${RING}`}>{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/auth/login" className={`inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-ivory transition-colors hover:text-khaki sm:px-3 ${RING}`}>Login</Link>
          <Link href={examLinks(exam).primary} onClick={() => trackLearningEvent("landing_cta_click", { section: "nav", cta: "start_free", exam })}
            className={`hidden min-h-11 items-center rounded-[4px] border border-khaki/70 px-4 text-sm font-semibold text-ivory transition-colors hover:bg-khaki hover:text-coal sm:inline-flex ${RING}`}>Start free</Link>
          <HomeNavMenu dark coursesHref={coursesHref} />
        </div>
      </div>
    </nav>
  );
}
