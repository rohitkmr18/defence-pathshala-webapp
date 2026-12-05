import Link from "next/link";
import Breadcrumbs from "@/components/public/Breadcrumbs";
import { ArrowRight } from "lucide-react";

// AFCAT guide facts: IAF AFCAT 01/2027 notification (released 12 November 2026) as published on the
// official AFCAT portal. Dates, vacancies, age windows and qualifications are cycle-specific:
// revalidate against the AFCAT 02/2027 notification once released.
const portal = "https://afcat.edcil.co.in";
const careers = "https://careerindianairforce.cdac.in";
const base = "https://www.defencepathshala.in";

const sections = [
  ["overview", "Overview"], ["dates", "Dates"], ["eligibility", "Eligibility"], ["pattern", "Exam pattern"],
  ["syllabus", "Syllabus"], ["selection", "Selection"], ["preparation", "Preparation"], ["faq", "FAQs"], ["sources", "Official sources"],
] as const;

const dates = [
  ["Online application opens", "12 November 2026"],
  ["Last date to apply", "11 December 2026"],
  ["AFCAT 01/2027 written exam", "31 January 2027 (Sunday)"],
  ["Course commencement", "January 2028"],
  ["Final-year students: proof of final-exam completion", "By 30 November 2027"],
];

const eligibility = [
  ["Flying branch: age", "20 to 24 years as on 1 January 2028 (born 2 January 2004 to 1 January 2008). Up to 26 years with a valid DGCA Commercial Pilot Licence."],
  ["Ground Duty (Technical and Non-Technical): age", "20 to 26 years as on 1 January 2028 (born 2 January 2002 to 1 January 2008)."],
  ["Flying branch: education", "Physics and Mathematics at Class 12, plus a 3-year degree in any discipline or a 4-year BE/B.Tech, with the minimum marks set in the notification."],
  ["Ground Duty Technical: education", "Physics and Mathematics at Class 12, plus a 4-year engineering or technology degree in the disciplines listed in the notification."],
  ["Ground Duty Non-Technical: education", "Varies by branch: Administration and Logistics accept a 3-year degree in any discipline; Accounts needs a commerce or finance qualification; Weapon Systems follows the Flying branch. See the notification for Education and Meteorology."],
  ["Final-year students", "May apply, subject to showing proof of completed final exams by the date in the notification."],
  ["Entries", "AFCAT Entry, NCC Special Entry and GATE Score Entry (Technical) for the 01/2027 cycle."],
];

const pattern = [
  ["General Awareness", "25", "75"],
  ["Verbal Ability in English", "30", "90"],
  ["Numerical Ability", "20", "60"],
  ["Reasoning and Military Aptitude", "25", "75"],
  ["Total", "100", "300"],
];

const syllabus = [
  ["General Awareness", "History, Geography, Civics and Polity, Economy, Environment, General Science, Defence and Current Affairs, Awards, Sports and Art and Culture"],
  ["Verbal Ability in English", "Reading comprehension, cloze test, error detection, sentence completion, synonyms and antonyms, idioms and phrases, one-word substitution, sentence rearrangement"],
  ["Numerical Ability", "Number system, decimals and fractions, percentages, ratio and proportion, average, profit and loss, simple and compound interest, time and work, time, speed and distance"],
  ["Reasoning and Military Aptitude", "Verbal reasoning (analogies, series, coding, blood relations, direction sense) and non-verbal reasoning (figure series, mirror and water images, embedded figures, paper folding, dice and cubes)"],
];

const faqs = [
  { q: "What is the AFCAT exam pattern?", a: "The AFCAT written test is an online, objective exam of 100 questions for 300 marks in 2 hours, in English only. It covers General Awareness, Verbal Ability in English, Numerical Ability, and Reasoning and Military Aptitude." },
  { q: "Is there negative marking in AFCAT?", a: "Yes. Each correct answer earns 3 marks and each wrong answer loses 1 mark. Unattempted questions carry no penalty." },
  { q: "What is the AFCAT age limit?", a: "For AFCAT 01/2027, age is counted as on 1 January 2028: 20 to 24 years for the Flying branch (up to 26 with a DGCA Commercial Pilot Licence) and 20 to 26 years for Ground Duty branches." },
  { q: "When is the AFCAT 1 2027 exam?", a: "The AFCAT 01/2027 written exam is scheduled for 31 January 2027. Applications open from 12 November 2026 to 11 December 2026." },
  { q: "Can final-year graduates apply for AFCAT?", a: "Yes. Final-year students can apply but must show proof that they completed their final exams by the date given in the notification (30 November 2027 for the 01/2027 cycle)." },
  { q: "Is Physics and Mathematics compulsory for AFCAT?", a: "Physics and Mathematics at Class 12 are required for the Flying branch, Ground Duty Technical and Weapon Systems. Several Ground Duty Non-Technical branches, such as Administration and Logistics, do not require them." },
  { q: "What happens after the AFCAT written exam?", a: "Qualified candidates are called to the Air Force Selection Board (AFSB) for a multi-day test and interview, followed by a medical examination. Flying branch candidates also take the Pilot Aptitude Battery Test (PABT). The final merit list depends on written and AFSB performance, medical fitness and vacancies." },
  { q: "How many times a year is AFCAT held?", a: "Twice a year. AFCAT 1 is usually held in the first quarter and AFCAT 2 in the second half of the year." },
];

const faqSchema = faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }));
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage", "@id": `${base}/exams/afcat#webpage`, url: `${base}/exams/afcat`,
      name: "AFCAT Exam Guide: Eligibility, Age Limit, Pattern & Syllabus",
      description: "Indian Air Force AFCAT guide covering AFCAT 01/2027 dates, eligibility, age limit, exam pattern, negative marking, syllabus and AFSB selection.",
      citation: [portal, careers],
      about: { "@type": "Thing", name: "Air Force Common Admission Test (AFCAT)" },
      dateModified: "2026-12-05",
    },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: "Examinations", item: `${base}/exams` },
      { "@type": "ListItem", position: 3, name: "AFCAT", item: `${base}/exams/afcat` },
    ] },
    { "@type": "FAQPage", mainEntity: faqSchema },
  ],
};

const th = "p-4 font-semibold text-slate-900";
const td = "p-4 text-slate-700";

export default function AfcatExamGuide() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Examinations", href: "/exams" }, { label: "AFCAT" }]} />
      <div className="mb-8 max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Indian Air Force examination guide</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">AFCAT Exam Guide: Eligibility, Pattern and Syllabus</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          The Air Force Common Admission Test (AFCAT) is how graduates join the Indian Air Force as commissioned officers in the Flying and Ground Duty branches.
          The written test has 100 questions for 300 marks in 2 hours, followed by the Air Force Selection Board (AFSB) and a medical examination.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/afcat" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">Free AFCAT mocks <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/library" className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50">Free revision library</Link>
        </div>
      </div>

      <nav aria-label="AFCAT guide sections" className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="mb-3 text-sm font-bold text-slate-900">On this page</p>
        <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-blue-700">
          {sections.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded py-1 underline-offset-4 hover:underline">{label}</a>)}
        </div>
      </nav>

      <div className="space-y-10">
        <section id="overview" aria-labelledby="afcat-overview" className="scroll-mt-24">
          <h2 id="afcat-overview" className="text-2xl font-bold text-slate-900">What is the AFCAT exam?</h2>
          <p className="mt-3 max-w-4xl leading-7 text-slate-700">
            AFCAT is conducted by the Indian Air Force twice a year for Short Service Commission entry into the Flying branch and the Ground Duty (Technical and Non-Technical) branches.
            Separate entries cover NCC Special Entry and, for technical roles, GATE Score Entry. Unlike UPSC exams, AFCAT is an online test run by the Air Force and conducted in English.
          </p>
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            <strong>Cycle-specific information:</strong> dates, age windows and qualifications on this page follow the AFCAT 01/2027 notification. The AFCAT 02/2027 notification will set the rules for the next cycle. This page is not an application notice.
          </p>
        </section>

        <section id="dates" aria-labelledby="afcat-dates" className="scroll-mt-24">
          <h2 id="afcat-dates" className="text-2xl font-bold text-slate-900">AFCAT 01/2027 important dates</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[480px] text-left text-sm">
              <caption className="sr-only">AFCAT 01/2027 important dates</caption>
              <thead className="bg-slate-100"><tr><th scope="col" className="p-4">Event</th><th scope="col" className="p-4">Date</th></tr></thead>
              <tbody>{dates.map(([k, v]) => <tr key={k} className="border-t border-slate-200 align-top"><th scope="row" className={th}>{k}</th><td className={td}>{v}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600">The Air Force can change dates. Confirm them on the official AFCAT portal.</p>
        </section>

        <section id="eligibility" aria-labelledby="afcat-eligibility" className="scroll-mt-24">
          <h2 id="afcat-eligibility" className="text-2xl font-bold text-slate-900">AFCAT eligibility</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">AFCAT 01/2027 age and education eligibility</caption>
              <thead className="bg-slate-100"><tr><th scope="col" className="p-4">Condition</th><th scope="col" className="p-4">Rule</th></tr></thead>
              <tbody>{eligibility.map(([k, v]) => <tr key={k} className="border-t border-slate-200 align-top"><th scope="row" className={th}>{k}</th><td className={td}>{v}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">Minimum marks, branch-wise degree lists, nationality, marital status and physical and medical standards are in the official notification.</p>
        </section>

        <section id="pattern" aria-labelledby="afcat-pattern" className="scroll-mt-24">
          <h2 id="afcat-pattern" className="text-2xl font-bold text-slate-900">AFCAT exam pattern</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[480px] text-left text-sm">
              <caption className="sr-only">AFCAT written test sections, questions and marks</caption>
              <thead className="bg-slate-100"><tr>{["Section", "Questions", "Marks"].map((x) => <th key={x} scope="col" className="p-4">{x}</th>)}</tr></thead>
              <tbody>{pattern.map(([k, ...v]) => <tr key={k} className="border-t border-slate-200 align-top"><th scope="row" className={th}>{k}</th>{v.map((x, i) => <td key={i} className={td}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            The test is online and objective, in English, and lasts 2 hours. A correct answer earns 3 marks, a wrong answer loses 1 mark and unattempted questions carry no penalty.
            Technical branches have historically had a separate 50-question Engineering Knowledge Test; check the notification to see whether it applies to your cycle.
          </p>
        </section>

        <section id="syllabus" aria-labelledby="afcat-syllabus" className="scroll-mt-24">
          <h2 id="afcat-syllabus" className="text-2xl font-bold text-slate-900">AFCAT syllabus</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">{syllabus.map(([name, desc]) => <div key={name} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold text-slate-900">{name}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></div>)}</div>
          <p className="mt-3 text-sm leading-6 text-slate-700">The Air Force does not publish a detailed topic list; these are the areas that recur in AFCAT papers. Question difficulty is roughly graduate level, with the English and reasoning sections tested for speed.</p>
        </section>

        <section id="selection" aria-labelledby="afcat-selection" className="scroll-mt-24">
          <h2 id="afcat-selection" className="text-2xl font-bold text-slate-900">Selection process</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
            "AFCAT online written test: 100 questions, 300 marks, 2 hours",
            "AFSB: Stage I (officer intelligence rating and picture perception test), then Stage II (psychological tests, group tasks and personal interview) over several days; Flying candidates also take the PABT",
            "Medical examination against Air Force standards",
            "Final merit list from written and AFSB performance, subject to fitness and vacancies",
          ].map((v, i) => <li key={v} className="rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700"><span className="mb-2 block text-lg font-extrabold text-blue-700">{String(i + 1).padStart(2, "0")}</span>{v}</li>)}</ol>
        </section>

        <section id="preparation" aria-labelledby="afcat-preparation" className="scroll-mt-24">
          <h2 id="afcat-preparation" className="text-2xl font-bold text-slate-900">How to prepare for AFCAT</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-700">
            AFCAT rewards speed and accuracy because a wrong answer costs a third of a correct one. Take timed full-length mocks, review which sections lose you marks, and build daily habits in English and arithmetic.
            For General Awareness, revise static topics and the last six months of current affairs.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/afcat" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">Attempt free AFCAT mocks</Link>
            <Link href="/current-affairs" className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50">Daily current affairs</Link>
            <Link href="/library" className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50">Free revision eBooks</Link>
          </div>
        </section>

        <section id="faq" aria-labelledby="afcat-faq" className="scroll-mt-24">
          <h2 id="afcat-faq" className="text-2xl font-bold text-slate-900">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">{faqs.map((f) => <details key={f.q} className="rounded-xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer font-semibold text-slate-900">{f.q}</summary><p className="mt-3 text-sm leading-6 text-slate-700">{f.a}</p></details>)}</div>
        </section>

        <section id="sources" aria-labelledby="afcat-sources" className="scroll-mt-24 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 id="afcat-sources" className="text-xl font-bold text-slate-900">Official sources</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-blue-700">
            <li><a href={portal} target="_blank" rel="noopener noreferrer" className="underline">AFCAT portal: notification and online application</a></li>
            <li><a href={careers} target="_blank" rel="noopener noreferrer" className="underline">Indian Air Force careers portal</a></li>
          </ul>
          <p className="mt-3 text-xs leading-5 text-slate-600">Prepared with reference to the AFCAT 01/2027 notification on 5 December 2026. Check the latest notification before applying.</p>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </div>
  );
}
