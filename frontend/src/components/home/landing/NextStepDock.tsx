"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight, ClipboardCheck, Crosshair, FlaskConical, Newspaper, Play, Radar, UserPlus, type LucideIcon } from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import { trackLearningEvent } from "@/lib/learning-events";
import { decodeHref, examLabel, mocksHref } from "./landingExam";
import { usePickedExam } from "./pickedExam";
import { BTN_BRASS } from "./ui";
import { useSection } from "./useSection";
import css from "./home.module.css";

interface Step { Icon: LucideIcon; say: string; note: string; cta: string; href: string; id: string }
interface Courses { base: string; combo: string; separate: string }

/** One next step for each section, in the words of that section. */
function steps(courses: Courses | null, exam: string | null): Record<string, Step> {
  const mock: Step = { Icon: ClipboardCheck, id: "free_mock", say: "First full mock, free", note: "Real clock, real marking", cta: "Take free mock", href: exam ? mocksHref(exam) : "/mock-tests" };
  const drill: Step = { Icon: Crosshair, id: "practise", say: "Real past questions", note: "Free, no sign-in", cta: "Start PYQs free", href: "/dashboard/practice" };
  return {
    loop: drill,
    pyqs: { Icon: Radar, id: "decode", say: exam ? `Every ${examLabel(exam)} topic` : "See every topic", note: "Counted year by year", cta: "Open Decode free", href: decodeHref(exam) },
    ...(courses ? { courses: { Icon: Play, id: "free_lesson", say: "Lesson 1 is free", note: "Video, sheet and quiz", cta: "Watch free lesson", href: `${courses.base}/learn/courses/physics#free-lesson` } } : {}),
    tools: { Icon: UserPlus, id: "free_account", say: "One free account", note: "Email code, no password", cta: "Create free account", href: authUrl("/auth/signup", "/dashboard") },
    mocks: mock,
    pricing: courses ? { Icon: FlaskConical, id: "combo", say: `All three, ${courses.combo}`, note: `${courses.separate} one by one`, cta: "Get all 3 courses", href: `${courses.base}/learn/courses#combo` } : mock,
    daily: { Icon: Newspaper, id: "current_affairs", say: "Today’s news", note: "Then a quiz", cta: "Read today’s current affairs", href: "/current-affairs" },
    trust: drill,
    "final-cta": mock,
  };
}

/** Stays at the bottom once the first screen has gone, and always offers the step that fits the section in view. */
export default function NextStepDock({ courses }: { courses: Courses | null }) {
  const all = steps(courses, usePickedExam());
  const at = useSection(Object.keys(all).join());
  const step = at ? all[at] : null;
  return (
    <div data-dock className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 transition duration-500 sm:px-3 sm:pb-5 ${step ? "" : "translate-y-24 opacity-0"}`} inert={!step}>
      <div className={`${css.bar3} ${css.foot} pointer-events-auto mx-auto flex items-center gap-3 px-4 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 text-white max-sm:rounded-t-2xl sm:max-w-[34rem] sm:rounded-2xl sm:p-2 sm:pl-3`}>
        {step && <>
          <span key={`i${step.id}`} aria-hidden className={`${css.swap} grid size-10 shrink-0 place-items-center rounded-xl bg-white/8 text-brass-soft max-sm:hidden`}><step.Icon className="size-5" /></span>
          <span key={`t${step.id}`} className={`${css.swap} min-w-0 flex-1 leading-tight max-[359px]:hidden`}><span className="block truncate text-[13.5px] font-black sm:text-[15px]">{step.say}</span><span className="mt-0.5 block truncate text-[11.5px] font-semibold text-slate-300 sm:text-xs">{step.note}</span></span>
          <Link key={`b${step.id}`} href={step.href} onClick={() => trackLearningEvent("landing_cta_click", { section: `dock_${at}`, cta: step.id })} className={`${BTN_BRASS} ${css.swap} !min-h-11 shrink-0 max-[359px]:flex-1 !px-3.5 !py-2 text-[13.5px] sm:!px-5 sm:text-[15px]`}>{step.cta}<ArrowRight aria-hidden className="size-4 max-sm:hidden" /></Link>
        </>}
      </div>
    </div>
  );
}
