"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight } from "lucide-react";
import DPLogo from "@/components/common/DPLogo";
import { trackLearningEvent } from "@/lib/learning-events";
import LandingMenu from "./LandingMenu";
import ScrollLine from "./ScrollLine";
import { useSection } from "./useSection";
import { BTN_BRASS, RING } from "./ui";
import css from "./home.module.css";

/** One solid bar, shared by the homepage and the About page. It rides over the page. The tab for the section in view is lit, and the reading line runs along its foot. */
export default function LandingNav({ coursesHref, home = true }: { coursesHref: string | null; home?: boolean }) {
  const at = useSection("loop,pyqs,courses,tools,mocks,pricing,daily,trust,final-cta");
  const links = [
    { href: `${home ? "" : "/"}#tools`, label: "What you get", section: "tools" },
    { href: "/mock-tests", label: "Mock tests", section: "mocks" },
    ...(coursesHref ? [{ href: coursesHref, label: "Courses", section: "courses" }] : []),
    { href: "/current-affairs", label: "Current affairs", section: "daily" },
    { href: `${home ? "" : "/"}#pricing`, label: "Pricing", section: "pricing" },
  ];
  return (
    <nav aria-label="Primary" className="pointer-events-none sticky top-0 z-50 -mb-[3.75rem] text-white sm:-mb-[5.25rem] sm:px-3 sm:pt-3">
      <div className={`${css.bar3} pointer-events-auto mx-auto flex h-[3.75rem] max-w-[80rem] items-center gap-2 pl-4 pr-2.5 max-sm:rounded-b-2xl sm:h-[4.5rem] sm:rounded-[1.35rem] sm:pl-5 sm:pr-3`}>
        <Link href="/" className={`flex shrink-0 items-center gap-3 rounded-lg ${RING}`}>
          <DPLogo lit className={`${css.mark} h-[1.9rem] w-auto sm:h-9`} />
          <span className="whitespace-nowrap text-[1.05rem] font-black tracking-[-0.02em] max-[339px]:hidden sm:text-[1.2rem]">Defence Pathshala</span>
        </Link>
        <ul className={`${css.track} mx-auto hidden items-center gap-0.5 rounded-full p-1 lg:flex`}>
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} data-here={at === l.section || undefined} className={`${css.tab} inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-semibold text-slate-300 hover:text-white xl:px-4 ${RING}`}>{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex shrink-0 items-center gap-1.5 max-lg:ml-auto sm:gap-2">
          <Link href="/auth/login" className={`inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-slate-100 transition-colors hover:text-brass-soft ${RING}`}>Login</Link>
          <Link href="/mock-tests" onClick={() => trackLearningEvent("landing_cta_click", { section: "nav", cta: "free_mock" })} className={`${BTN_BRASS} !min-h-11 !px-4 !py-2 text-sm max-sm:hidden`}>Free mock<ArrowRight aria-hidden className="size-4" /></Link>
          <LandingMenu coursesHref={coursesHref} />
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"><ScrollLine /></span>
      </div>
    </nav>
  );
}
