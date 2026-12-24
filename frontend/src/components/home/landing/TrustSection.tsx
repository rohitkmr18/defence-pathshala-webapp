import Link from "next/link";
import { Plus } from "lucide-react";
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
      <div className={`${WRAP} grid gap-20 lg:grid-cols-[1fr_1.25fr] lg:gap-20`}>
        <section aria-labelledby="checks-title" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Heading id="checks-title">Every answer is checked. Here’s how.</Heading>
          <p className="mt-5 text-[17px] font-[650] leading-relaxed sm:text-xl">Built by an IIT Kanpur graduate who ranked AIR 163 in UPSC CAPF AC.</p>
          <ol className="mt-9 divide-y divide-ink/20 border-y border-ink/20">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="grid grid-cols-[2.6rem_1fr] py-4">
                <span aria-hidden className="text-[1.4rem] font-semibold leading-tight tracking-[-0.03em]">{i + 1}</span>
                <div><h3 className="text-lg font-semibold leading-snug">{c.title}</h3><p className="mt-1 text-[17px] leading-relaxed text-ink/80">{c.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[15px] leading-relaxed text-ink/80">Questions UPSC cancelled are never scored as official PYQs. Some are corrected and offered as clearly labelled DP-adapted questions.</p>
          <Link href="/about" className={`${LINK} mt-3`}>Who built Defence Pathshala</Link>
        </section>
        {/* Native disclosure rows: closed answers stay in the HTML, so crawlers and AI answer engines can read them. */}
        <section aria-labelledby="faq-title" className="min-w-0">
          <h2 id="faq-title" className="text-balance font-semibold tracking-[-0.035em] text-[1.6rem] leading-tight sm:text-[2rem]">Defence exam preparation FAQs</h2>
          <div className="mt-7 divide-y divide-ink/20 border-y border-ink/20 lg:mt-9">
            {faqs.slice(0, SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}
          </div>
          <details className="group/more">
            <summary className={`${LINK} mt-4 cursor-pointer list-none text-[17px] group-open/more:hidden [&::-webkit-details-marker]:hidden`}>{faqs.length - SHOWN} more questions</summary>
            <div className="divide-y divide-ink/20 border-b border-ink/20">{faqs.slice(SHOWN).map((faq) => <Faq key={faq.question} faq={faq} />)}</div>
          </details>
        </section>
      </div>
    </div>
  );
}
