import { Plus } from "lucide-react";
import type { FAQItem } from "../homeFaqs";
import { BAND, Heading, RING, WRAP } from "./ui";

/** Native disclosure rows: closed answers stay in the HTML, so crawlers and AI answer engines can read them. */
export default function FaqSection({ faqs }: { faqs: FAQItem[] }) {
  return (
    <section aria-labelledby="faq-title" className={`bg-white ${BAND}`}>
      <div className={`${WRAP} grid gap-8 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16`}>
        <Heading id="faq-title" className="text-ink lg:sticky lg:top-28 lg:self-start">Defence exam preparation FAQs</Heading>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq, i) => (
            <details key={faq.question} open={i === 0} className="group">
              <summary className={`flex cursor-pointer list-none items-center justify-between gap-5 py-4 text-base font-semibold tracking-[-0.01em] text-ink hover:text-blue-700 sm:py-5 sm:text-lg [&::-webkit-details-marker]:hidden ${RING}`}>
                {faq.question}<Plus aria-hidden className="size-5 shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-[44rem] pb-5 pr-8 text-[15px] leading-relaxed text-slate-600 sm:text-base">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
