import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { ArrowRight, ClipboardCheck, Compass, House, Newspaper, Radar } from "lucide-react";

// Rendered for unknown URLs and every notFound(). Next keeps the 404 status and adds noindex.
// No navbar here: inside /pyqs the section layout already renders one.
export const metadata: Metadata = { title: "Page not found" };

const ROUTES = [
  { href: "/", label: "Home", note: "Start from the top", icon: House },
  { href: "/pyqs/cds", label: "PYQ archive", note: "CDS, CAPF and NDA papers", icon: Radar },
  { href: "/mock-tests", label: "Mock tests", note: "Full papers with a debrief", icon: ClipboardCheck },
  { href: "/current-affairs", label: "Current affairs", note: "Today's edition and quiz", icon: Newspaper },
];

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-field px-4 py-12">
      <div className="w-full max-w-2xl">
        <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-7 text-white shadow-xl shadow-slate-900/10 sm:p-10">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{"// 404 · Off the map"}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">This page could not be found.</h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
            The link may be old or mistyped. Your saved answers and mock attempts are safe — pick up from one of these.
          </p>
          <Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brass px-5 text-sm font-bold text-ink hover:bg-brass-soft">
            <Compass className="h-4 w-4" /> Go to my dashboard
          </Link>
        </section>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {ROUTES.map(({ href, label, note, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-slate-900">{label}</span>
                  <span className="block text-xs text-slate-500">{note}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
