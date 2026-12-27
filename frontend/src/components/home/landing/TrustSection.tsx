import Link from "next/link";
import { Plus } from "lucide-react";
import { FOUNDER } from "@/lib/brand";
import type { FAQItem } from "../homeFaqs";
import { BAND, Heading, LINK, RING, WRAP } from "./ui";

const CHECKS = [
  { title: "Official UPSC key", text: "Where UPSC has released its key, that key is the answer." },
  { title: "Independent solve", text: "Where it hasn’t, advanced AI models solve every question independently." },
  { title: "Cross-check", text: "Those answers are matched against other published keys." },
  { title: "Founder review", text: "The founder settles every disagreement personally." },
];

/** Questions shown at once. The rest open from one line, and stay in the HTML. */
const SHOWN = 4;

function Faq({ faq }: { faq: FAQItem }) {
  return (
    <details className="group">
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-medium leading-snug hover:text-blue-700 [&::-webkit-details-marker]:hidden ${RING}`}>
        {faq.question}<Plus aria-hidden className="size-5 shrink-0 motion-safe:transition-transform motion-safe:duration-300 group-open:rotate-45" />
      </summary>
      <p className="max-w-[42rem] pb-6 pr-8 text-[17px] leading-relaxed text-ink/80">{faq.answer}</p>
    </details>
  );
}

/** How answers are checked, beside the questions people ask before they start. No portrait: the record speaks. */
export default function TrustSection({ faqs }: { faqs: FAQItem[] }) {
  return (
    <div className={`bg-field text-ink ${BAND}`}>
      <div className={WRAP}>
        <section aria-labelledby="checks-title">
          <Heading id="checks-title" className="max-w-[10em]">Every answer is checked. Here’s how.</Heading>
          <ol className="mt-10 grid gap-x-8 lg:mt-16 lg:grid-cols-4">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="border-t border-ink/20 py-5 max-lg:grid max-lg:grid-cols-[2.6rem_1fr] lg:pt-6">
                <span aria-hidden className="text-2xl font-[560] leading-tight tracking-[-0.03em] lg:block lg:pb-12 lg:text-[2.6rem] lg:leading-none">{i + 1}</span>
                <div><h3 className="text-xl font-[600] leading-snug tracking-[-0.02em]">{c.title}</h3><p className="mt-1.5 text-[17px] leading-relaxed text-ink/80">{c.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-3 max-w-[46rem] text-[15px] leading-relaxed text-ink/80">Questions UPSC cancelled are never scored as official PYQs. Some are corrected and offered as clearly labelled DP-adapted questions.</p>
          {/* The founder settles the disagreements, so the record stands here, without a portrait. */}
          <div className="mt-12 grid gap-y-8 rounded-[2rem] bg-ink p-6 text-white sm:p-10 lg:mt-20 lg:grid-cols-[1fr_2.1fr] lg:items-center lg:p-14">
            <div><p className="max-w-[15em] text-balance text-xl font-[560] leading-snug tracking-[-0.02em] sm:text-2xl">Built by someone who has cleared these papers.</p><Link href="/about" className={`${LINK} mt-2 text-[17px] text-slate-300`}>Who built Defence Pathshala</Link></div>
            <dl className="grid gap-y-5 sm:grid-cols-3 sm:gap-x-8">
              {FOUNDER.credentials.map((c) => <div key={c.label} className="flex items-baseline justify-between gap-3 border-t border-white/20 pt-4 max-sm:flex-row-reverse sm:flex-col-reverse sm:justify-end"><dt className="text-[15px] sm:mt-1.5 sm:text-[17px] text-slate-300">{c.detail}</dt><dd className="whitespace-nowrap text-[1.6rem] font-[560] leading-none tracking-[-0.045em] text-brass-soft sm:text-[2rem] xl:text-[2.6rem]">{c.label.replace("CDS written ×4", "CDS ×4")}</dd></div>)}
            </dl>
          </div>
        </section>
        {/* Native disclosure rows: closed answers stay in the HTML, so crawlers and AI answer engines can read them. */}
        <section aria-labelledby="faq-title" className="mt-16 grid gap-x-16 lg:mt-28 lg:grid-cols-[1fr_1.7fr]">
          <h2 id="faq-title" className="max-w-[8em] text-balance text-[1.9rem] font-[560] leading-[1.05] tracking-[-0.04em] sm:text-[2.6rem]">Defence exam preparation FAQs</h2>
          <div>
          <div className="mt-7 divide-y divide-ink/20 border-y border-ink/20 lg:mt-0">
            {faqs.slice(0, SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}
          </div>
          <details className="group/more">
            <summary className={`${LINK} mt-4 cursor-pointer list-none text-[17px] group-open/more:hidden [&::-webkit-details-marker]:hidden`}>{faqs.length - SHOWN} more questions</summary>
            <div className="divide-y divide-ink/20 border-b border-ink/20">{faqs.slice(SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}</div>
          </details>
          </div>
        </section>
      </div>
    </div>
  );
}
