import type { ReactNode } from "react";
import Link from "@/components/common/AppLink";
import { Award, BadgeCheck, Cpu, FileCheck2, GitMerge, GraduationCap, Plus, ShieldAlert, Target } from "lucide-react";
import { FOUNDER } from "@/lib/brand";
import type { FAQItem } from "../homeFaqs";
import { Accent, Badge, BAND, Eyebrow, Heading, LINK, RING, WRAP } from "./ui";

const CHECKS = [
  { Icon: FileCheck2, title: "Official UPSC key", text: "Where UPSC has released its key, that key is the answer." },
  { Icon: Cpu, title: "Independent solve", text: "Where it hasn’t, advanced AI models solve every question independently." },
  { Icon: GitMerge, title: "Cross-check", text: "Those answers are matched against other published keys." },
  { Icon: BadgeCheck, title: "Founder review", text: "The founder settles every disagreement personally." },
];

const CREDENTIAL_ICONS = [GraduationCap, Award, Target];

/** Questions shown at once. The rest open from one line, and stay in the HTML. */
const SHOWN = 3;

function Faq({ faq }: { faq: FAQItem }) {
  return (
    <details className="group">
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-bold sm:py-5 leading-snug hover:text-blue-700 sm:text-lg [&::-webkit-details-marker]:hidden ${RING}`}>
        {faq.question}<span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 motion-safe:transition motion-safe:duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-brass-soft"><Plus className="size-4" /></span>
      </summary>
      <p className="pb-5 pr-12 text-[15px] leading-relaxed text-slate-600 sm:text-base">{faq.answer}</p>
    </details>
  );
}

/** How answers are checked, who settles the disagreements, and the questions people ask before they start. */
export default function TrustSection({ faqs, children }: { faqs: FAQItem[]; children?: ReactNode }) {
  return (
    <div className={`border-t border-slate-200 bg-field text-ink ${BAND}`}>
      <div className={WRAP}>
        <section id="trust" aria-labelledby="checks-title">
          <div className="mx-auto max-w-3xl sm:text-center">
            <Eyebrow>Answer checking</Eyebrow>
            <Heading id="checks-title">Every answer is checked. <Accent>Here’s how.</Accent></Heading>
          </div>
          <ol className="relative mt-7 grid grid-cols-2 gap-x-4 gap-y-5 sm:mt-14 md:grid-cols-4 md:gap-4">
            <span aria-hidden className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent md:block" />
            {CHECKS.map((c) => (
              <li key={c.title} className="relative md:text-center">
                <Badge className="relative size-10 border border-brass/40 shadow-lg md:mx-auto md:size-14"><c.Icon className="size-6" /></Badge>
                <div><h3 className="mt-2.5 text-base font-black md:mt-4 md:text-lg">{c.title}</h3><p className="mt-1 text-[13px] leading-snug text-slate-600 md:mx-auto md:text-[15px] md:leading-relaxed md:max-w-[15rem]">{c.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-7 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950 sm:p-5"><ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-amber-700" /><span><strong>Questions UPSC cancelled are never scored as official PYQs.</strong> Some are corrected and offered as clearly labelled DP-adapted questions.</span></p>
          <div className="relative isolate mt-10 grid gap-6 max-sm:hidden overflow-hidden rounded-3xl border border-brass/25 bg-ink p-5 text-white shadow-xl sm:p-8 lg:grid-cols-[1fr_1.9fr] lg:items-center">
            <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
            <div><p className="max-w-[18em] text-balance text-xl font-black leading-snug tracking-tight sm:text-2xl">Built by someone who has cleared these papers.</p><Link href="/about" className={`${LINK} mt-1 text-sm text-brass-soft`}>Who built Defence Pathshala</Link></div>
            <dl className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {FOUNDER.credentials.map((c, i) => { const Icon = CREDENTIAL_ICONS[i]; return (
                <div key={c.label} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 max-sm:flex-col max-sm:gap-2 max-sm:text-center sm:p-3">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brass/15 text-brass-soft ring-1 ring-brass/30"><Icon className="size-5" /></span>
                  <div className="flex min-w-0 flex-col-reverse"><dt className="text-xs text-slate-300">{c.detail}</dt><dd className="whitespace-nowrap text-sm font-black sm:text-base">{c.label.replace("CDS written ×4", "CDS ×4")}</dd></div>
                </div>
              ); })}
            </dl>
          </div>
        </section>
        {children}
        {/* Native disclosure rows: closed answers stay in the HTML, so crawlers and AI answer engines can read them. */}
        <section aria-labelledby="faq-title" className="mt-12 grid gap-x-16 gap-y-5 lg:mt-24 lg:grid-cols-[0.8fr_1.2fr]">
          <div><Eyebrow>Questions</Eyebrow><h2 id="faq-title" className="mt-4 text-balance text-3xl font-black leading-tight tracking-tight sm:text-4xl">Defence exam preparation FAQs</h2></div>
          <div>
            <div className="divide-y divide-slate-200 border-y border-slate-200">{faqs.slice(0, SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}</div>
            <details className="group/more">
              <summary className={`${LINK} mt-3 cursor-pointer list-none group-open/more:hidden [&::-webkit-details-marker]:hidden`}>{faqs.length - SHOWN} more questions</summary>
              <div className="divide-y divide-slate-200 border-b border-slate-200">{faqs.slice(SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}</div>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
