"use client";
import Link from "next/link";
import { useState } from "react";
import { Atom, Dna, FlaskConical, ShieldCheck } from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import { trackLearningEvent } from "@/lib/learning-events";
import { COMBO, COMBO_SEPARATE_PAISE, COURSES, courseBySku, rupees, type CourseSku } from "@/lib/learn/catalogue";
import { buyCourse, type StoreStatus } from "@/app/learn/courses/store-client";

const ICONS: Record<CourseSku, typeof Atom> = { physics: Atom, chemistry: FlaskConical, biology: Dna };
const included = COURSES.filter((c) => COMBO.courses.includes(c.sku));
const videos = included.reduce((n, c) => n + c.stats.videos, 0);
const mcqs = included.reduce((n, c) => n + parseInt(c.stats.mcqs, 10), 0);
const button = "inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brass-soft px-5 text-base font-extrabold text-ink hover:bg-brass focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60";

/**
 * All three Science courses for one price. The parent shows it only to learners who own none of them:
 * for anyone else the remaining single courses cost less, and the database refuses the combo.
 */
export default function ComboOffer({ status, guest, returnTo }: { status?: StoreStatus; guest: boolean; returnTo: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function enrol() {
    if (busy) return;
    setBusy(true);
    setMsg("");
    trackLearningEvent("course_enrol_tap", { sku: COMBO.sku, signed_in: true });
    try {
      // A full load, because the learner may already be on this page and the list must refresh.
      if (await buyCourse(COMBO.sku, "Physics, Chemistry and Biology courses", COMBO.accessDays)) window.location.assign("/learn/courses");
    } catch (e) {
      setMsg((e as Error).message === "403"
        ? "You already have one of these courses, so the single courses cost you less."
        : "Payment confirmation is pending. Refresh in a minute before trying again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="combo" aria-labelledby="combo-title" className="relative isolate scroll-mt-20 overflow-hidden rounded-3xl bg-ink text-white shadow-md">
      <div aria-hidden className="absolute inset-0 -z-20" style={{ background: "radial-gradient(90% 140% at 100% 0%, #16294a 0%, #0a1628 60%)" }} />
      <div aria-hidden className="dp-blueprint absolute inset-0 -z-10" />
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_260px] md:items-center">
        <div>
          <p className="text-sm font-bold text-brass-soft">{COMBO.title}</p>
          <h3 id="combo-title" className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">All three courses, one payment</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {COMBO.courses.map((sku) => {
              const Icon = ICONS[sku];
              return <li key={sku} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-extrabold ring-1 ring-white/20"><Icon aria-hidden className="size-4 text-brass-soft" />{courseBySku(sku)?.title}</li>;
            })}
          </ul>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">{videos} video lessons, a revision sheet for each and {mcqs.toLocaleString("en-IN")}+ practice MCQs. {COMBO.accessDays} days of full access to all three.</p>
        </div>
        <div>
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <strong className="text-4xl font-black tabular-nums">{rupees(COMBO.pricePaise)}</strong>
            <span className="text-sm text-slate-300">{rupees(COMBO_SEPARATE_PAISE)} if bought one by one</span>
          </p>
          <div className="mt-3">
            {guest ? (
              <Link href={authUrl("/auth/login", returnTo)} onClick={() => trackLearningEvent("course_enrol_tap", { sku: COMBO.sku, signed_in: false })} className={button}>Sign in to get all three</Link>
            ) : (
              <button type="button" onClick={enrol} disabled={busy || !status?.enabled} className={button}>
                {busy ? "Opening checkout…" : status && !status.enabled ? "Enrolment opens soon" : "Get all three"}
              </button>
            )}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400"><ShieldCheck aria-hidden className="size-3.5" /> Secure payment by Razorpay</p>
          {msg && <p role="status" className="mt-2 text-sm text-amber-200">{msg}</p>}
        </div>
      </div>
    </section>
  );
}
