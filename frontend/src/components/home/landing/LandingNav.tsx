"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DPLogo from "@/components/common/DPLogo";
import { trackLearningEvent } from "@/lib/learning-events";
import HomeNavMenu from "../HomeNavMenu";
import { RING, WRAP } from "./ui";

/** Quiet over the opening question, which is the first thing to tap. Once that has scrolled away, the free mock stays in reach. */
export default function LandingNav({ coursesHref }: { coursesHref: string | null }) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const first = document.getElementById("opening");
    if (!first) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: "-120px 0px 0px" });
    io.observe(first);
    return () => io.disconnect();
  }, []);
  const links = [
    { href: "#tools", label: "What you get" },
    { href: "/mock-tests", label: "Mock tests" },
    ...(coursesHref ? [{ href: coursesHref, label: "Courses" }] : []),
    { href: "/current-affairs", label: "Current affairs" },
    { href: "#pricing", label: "Pricing" },
  ];
  return (
    <nav aria-label="Primary" className="sticky top-0 z-50 bg-ink text-white">
      <div className={`${WRAP} flex min-h-16 items-center justify-between gap-2 py-2 sm:gap-6 lg:min-h-[5.5rem]`}>
        <Link href="/" className={`flex items-center gap-2.5 rounded-xl ${RING}`}>
          <span className="rounded-lg bg-white p-1"><DPLogo className="h-6 w-auto sm:h-7" /></span>
          <span className={`whitespace-nowrap text-base font-semibold tracking-[-0.015em] sm:text-lg ${past ? "max-[389px]:hidden" : "max-[339px]:hidden"}`}>Defence Pathshala</span>
        </Link>
        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} className={`inline-flex min-h-11 items-center rounded-lg px-3 text-base text-slate-300 transition-colors hover:text-white ${RING}`}>{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <Link href="/auth/login" className={`inline-flex min-h-11 items-center rounded-lg px-3 text-base font-semibold transition-colors hover:text-brass-soft ${RING} ${past ? "max-sm:hidden" : ""}`}>Login</Link>
          {past && <Link href="/mock-tests" onClick={() => trackLearningEvent("landing_cta_click", { section: "nav", cta: "free_mock" })} className={`bg-blue-700 text-white hover:bg-blue-800 inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-4 text-base font-semibold transition-colors sm:px-5 ${RING}`}>Free mock</Link>}
          <HomeNavMenu dark coursesHref={coursesHref} />
        </div>
      </div>
    </nav>
  );
}
