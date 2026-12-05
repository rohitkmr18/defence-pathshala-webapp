"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

/** The two views of the single "Decode PYQs" page. */
export const DECODE_PYQ_TABS = [
  { id: "practice", label: "Practice", href: "/dashboard/practice" },
  { id: "explore", label: "Explore", href: "/dashboard/question-bank" },
] as const;

/** Only these params describe the learner's exam/paper and survive a tab switch; filters differ per tab. */
const CARRY_PARAMS = ["paper", "exam", "origin"];

export function isDecodePyqPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return DECODE_PYQ_TABS.some(tab => path === tab.href || path.startsWith(`${tab.href}/`));
}

function DecodePyqTabsInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = pathname.startsWith("/dashboard/question-bank") ? "explore" : "practice";
  const hrefFor = (base: string) => {
    const next = new URLSearchParams();
    for (const key of CARRY_PARAMS) {
      const value = searchParams.get(key);
      if (value) next.set(key, value);
    }
    const qs = next.toString();
    return qs ? `${base}?${qs}` : base;
  };

  return (
    <div className="mb-5 sm:mb-6">
      <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Decode PYQs</h1>
      <nav aria-label="Decode PYQs views" className="mt-3 inline-flex w-full gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:w-auto">
        {DECODE_PYQ_TABS.map(tab => (
          <Link
            key={tab.id}
            href={hrefFor(tab.href)}
            aria-current={active === tab.id ? "page" : undefined}
            className={`flex-1 whitespace-nowrap rounded-lg px-6 py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:flex-none ${
              active === tab.id ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:bg-white/70"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function DecodePyqTabs() {
  return <Suspense fallback={<div className="mb-5 h-[88px] sm:mb-6" />}><DecodePyqTabsInner /></Suspense>;
}
