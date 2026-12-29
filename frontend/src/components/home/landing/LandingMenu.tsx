"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/common/AppLink";
import { BookOpen, ClipboardCheck, GraduationCap, Newspaper, Radar, X, type LucideIcon } from "lucide-react";
import { MONO, RING } from "./ui";
import css from "./home.module.css";

const TOOLS: { href: string; label: string; note: string; Icon: LucideIcon }[] = [
  { href: "/dashboard/practice?paper=gs", label: "Decode PYQs", note: "Real past questions, free", Icon: Radar },
  { href: "/mock-tests", label: "DP Mock Tests", note: "First full mock free", Icon: ClipboardCheck },
  { href: "/current-affairs", label: "Current Affairs", note: "Daily brief and quiz", Icon: Newspaper },
  { href: "/library", label: "Free Library", note: "eBooks to revise from", Icon: BookOpen },
];
const EXAMS = [
  { title: "Past papers", links: [["/pyqs/cds", "CDS PYQs"], ["/pyqs/capf", "CAPF PYQs"], ["/pyqs/nda", "NDA PYQs"]] },
  { title: "Exam guides", links: [["/exams/cds", "CDS Exam"], ["/exams/capf", "CAPF Exam"], ["/exams/nda", "NDA Exam"]] },
];

/** The homepage's site menu: the tools first, then every exam. It closes on Escape, on a tap outside and when a link is followed. */
export default function LandingMenu({ coursesHref }: { coursesHref: string | null }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);
  const close = () => setOpen(false);
  const tools = coursesHref ? [...TOOLS.slice(0, 2), { href: coursesHref, label: "Science Courses", note: "First lesson free", Icon: GraduationCap }, ...TOOLS.slice(2)] : TOOLS;
  return (
    <div ref={wrap} className="sm:relative">
      <button ref={button} type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="home-nav-menu" aria-label={open ? "Close menu" : "Open menu"}
        className={`${css.key} grid size-11 cursor-pointer place-items-center rounded-xl ${RING}`}>
        {open ? <X aria-hidden className="size-5" /> : <span aria-hidden className="grid gap-[5px]"><span className="block h-0.5 w-5 rounded-full bg-white" /><span className="ml-auto block h-0.5 w-3.5 rounded-full bg-brass-soft" /><span className="block h-0.5 w-5 rounded-full bg-white" /></span>}
      </button>
      {open && (
        <nav id="home-nav-menu" aria-label="Site menu" className={`${css.bar3} ${css.menu} !absolute right-0 top-full z-50 max-h-[calc(100svh-5.5rem)] overflow-y-auto overscroll-contain rounded-2xl p-3 max-sm:inset-x-2 max-sm:mt-2 sm:mt-5 sm:w-[23rem] sm:p-4`}>
          <ul>
            {tools.map(({ href, label, note, Icon }) => (
              <li key={href}><Link href={href} onClick={close} className={`group flex min-h-14 items-center gap-3 rounded-xl px-2 transition-colors hover:bg-white/8 ${RING} !outline-offset-0`}>
                <span aria-hidden className={`${css.key} grid size-10 shrink-0 place-items-center rounded-xl text-brass-soft`}><Icon className="size-5" /></span>
                <span className="leading-tight"><span className="block text-[15px] font-bold">{label}</span><span className="mt-0.5 block text-xs font-medium text-slate-300">{note}</span></span>
              </Link></li>
            ))}
          </ul>
          {EXAMS.map(({ title, links }) => (
            <div key={title} className="mt-3 border-t border-white/10 px-2 pt-3">
              <p className={`${MONO} text-[10px] tracking-[0.18em] text-brass-soft`}>{title}</p>
              <ul className="mt-2 grid grid-cols-3 gap-2">
                {links.map(([href, label]) => <li key={href}><Link href={href} onClick={close} className={`${css.key} flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl text-[13px] font-bold ${RING} !outline-offset-0`}>{label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="mt-3 flex border-t border-white/10 pt-2 text-sm font-bold text-slate-200">
            {[["/about", "About"], ["/auth/login", "Login"]].map(([href, label]) => <Link key={href} href={href} onClick={close} className={`inline-flex min-h-11 items-center rounded-lg px-2.5 transition-colors hover:text-brass-soft ${RING} !outline-offset-0`}>{label}</Link>)}
          </div>
        </nav>
      )}
    </div>
  );
}
