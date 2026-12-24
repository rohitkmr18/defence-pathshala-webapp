import Link from "next/link";
import { Plus } from "lucide-react";
import type { FAQItem } from "../homeFaqs";
import { BAND, Heading, LINK, NAVY, RING, WRAP } from "./ui";

const CHECKS = [
  { title: "Official UPSC key", text: "Where UPSC has released its key, that key is the answer." },
  { title: "Independent solve", text: "Where it hasn’t, advanced AI models solve every question independently." },
  { title: "Cross-check", text: "Those answers are matched against other published keys." },
  { title: "Founder review", text: "Rohit settles every disagreement personally." },
];

/** How answers are checked, beside the questions people ask before they start. No portrait: the record speaks. */
export default function TrustSection({ faqs }: { faqs: FAQItem[] }) {
  return (
    <div className={`${NAVY} [--accent:var(--color-blue-400)] ${BAND}`}>
      <div className={`${WRAP} grid gap-20 lg:grid-cols-[1fr_1.25fr] lg:gap-24`}>
        <section aria-labelledby="checks-title" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <Heading id="checks-title" accent="verified like evidence.">Every answer,</Heading>
          <ol className="mt-9 divide-y divide-white/20 border-y border-white/20">
            {CHECKS.map((c, i) => (
              <li key={c.title} className="grid grid-cols-[2.6rem_1fr] py-4">
                <span aria-hidden className="font-black tracking-[-0.03em] text-[1.4rem] leading-tight text-brass-soft">{i + 1}</span>
                <div><h3 className="text-lg font-semibold leading-snug">{c.title}</h3><p className="mt-1 text-[17px] leading-relaxed text-slate-300">{c.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[15px] leading-relaxed text-slate-300">Questions UPSC cancelled are never scored as official PYQs. Some are corrected and offered as clearly labelled DP-adapted questions.</p>
          <Link href="/about" className={`${LINK} mt-3 text-brass-soft`}>Who built Defence Pathshala</Link>
        </section>
        {/* Native disclosure rows: closed answers stay in the HTML, so crawlers and AI answer engines can read them. */}
        <section aria-labelledby="faq-title" className="min-w-0">
          <h2 id="faq-title" className="font-black tracking-[-0.03em] text-[1.6rem] leading-tight sm:text-[2rem]">Defence exam preparation FAQs</h2>
          <div className="mt-7 divide-y divide-white/20 border-y border-white/20 lg:mt-9">
            {faqs.map((faq, i) => (
              <details key={faq.question} open={i === 0} className="group">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-medium leading-snug hover:text-brass-soft [&::-webkit-details-marker]:hidden ${RING}`}>
                  {faq.question}<Plus aria-hidden className="size-5 shrink-0 text-brass-soft motion-safe:transition-transform motion-safe:duration-300 group-open:rotate-45" />
                </summary>
                <p className="max-w-[42rem] pb-6 pr-8 text-[17px] leading-relaxed text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
