import Link from "@/components/common/AppLink";
import { CDS_DIAGNOSTIC_HREF } from "@/lib/mock/cds-diagnostic";
import { pageMetadata } from "@/lib/seo-metadata";
import { loadCdsPublicMocks } from "@/lib/public-mock-inventory";
import { mockCatalogueHref } from "@/lib/mock/papers";
import { SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { walletEnabled } from "@/lib/wallet/config";

export const dynamic = "force-dynamic";
export const metadata = {
  ...pageMetadata({
    title: "CDS Mock Tests 2027: GK & English Practice",
    description: "CDS GK and CDS English full-length mock tests online: 120 questions, 2 hours, UPSC-pattern negative marking, explanations and topic-wise performance analysis.",
    path: "/mock-tests/cds",
    image: "/mock/cds-gk-banner.jpg",
    imageWidth: 1200,
    imageHeight: 675,
  }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

const faqs = [
  walletEnabled()
    ? ["Where can I take a CDS mock test online?", "Choose an available CDS paper and sign in to see your next available mock. The mock page shows any coin cost before you start."]
    : ["Where can I take a free CDS mock test online?", "Defence Pathshala provides free full-length CDS General Knowledge and CDS English mocks. Pick a published mock below and sign in to begin, resume or review an attempt."],
  ["What is the CDS mock test pattern?", "The CDS General Knowledge and English papers each have 120 questions, 100 marks and a two-hour duration. DP mocks follow this format, with +0.83 for a correct answer and −0.28 for a wrong one."],
  ["Is there negative marking in CDS GK and English?", "An incorrect answer costs one-third of the marks assigned to a question. Unanswered questions receive zero marks."],
  ["What can I review after a CDS mock?", "Review the score, subject-level performance, difficulty breakdown, answers and explanations to plan the next revision session."],
  ["Is there a CDS Mathematics mock?", "When a CDS Mathematics mock is published, it appears under CDS on the Full Mocks page. The Mathematics paper has 100 questions, 100 marks and a two-hour duration."],
];

export default async function CdsMockSearchPage() {
  const free = !walletEnabled();
  const tests = free ? await loadCdsPublicMocks() : [];
  const paperLinks = [
    { id: "cds-gk", label: "CDS General Knowledge", detail: "Find the GK subjects costing you marks and plan what to revise." },
    { id: "cds-english", label: "CDS English", detail: "Review how you performed in grammar, vocabulary, reading and sentence organisation." },
  ];
  const showDiagnostic = Boolean(sectionalRuntime());
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
          { "@type": "ListItem", position: 2, name: "CDS Mock Tests", item: `${SITE_URL}/mock-tests/cds` },
        ],
      },
      ...(tests && tests.length
        ? [{
            "@type": "ItemList",
            name: (free ? "Free " : "") + "CDS full-length mock tests",
            itemListElement: tests.map((test, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: test.title,
              url: `${SITE_URL}${mockCatalogueHref(test.paper_id)}`,
            })),
          }]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="bg-slate-950 px-4 py-12 text-white sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <Link href="/mock-tests" className="text-sm font-semibold text-blue-300 hover:underline">All defence mock tests</Link>
            <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">CDS Mock Test 2027</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-200">Attempt full-length CDS General Knowledge and English mocks online. Simulate the UPSC paper pattern, review explanations and identify topics that need revision.</p>
            <dl className="mt-6 grid max-w-xl grid-cols-3 gap-2 text-center">{[["120","Questions"],["120 min","Duration"],["100","Marks"]].map(([value,label]) => <div key={label} className="rounded-xl bg-white/10 p-3"><dt className="text-xs text-slate-300">{label}</dt><dd className="mt-1 text-xl font-black">{value}</dd></div>)}</dl>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {showDiagnostic && <Link href={CDS_DIAGNOSTIC_HREF} className="inline-flex min-h-12 items-center rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-500">Try the 25-question CDS GK diagnostic</Link>}
              <a href="#cds-available-mocks" className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-5 py-3 font-bold text-white">Explore CDS full mocks</a>
            </div>
            {showDiagnostic && <p className="mt-2 text-sm text-slate-300">Sectional: 10 coins. Eligible learners can use their welcome coins; full mocks have separate pricing.</p>}
          </div>
        </section>
        <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
          <section id="cds-available-mocks" className="scroll-mt-24" aria-labelledby="cds-catalogue-title">
            <h2 id="cds-catalogue-title" className="text-2xl font-black">{free ? "Available CDS full-length mock tests" : "Choose your CDS paper"}</h2>
            <p className="mt-2 text-sm text-slate-600">{free ? "Published tests only. Sign in when you are ready to attempt a mock." : "Full papers follow the two-hour CDS format. Choose your paper to find your next mock."}</p>
            {!free ? <ul className="mt-5 grid gap-4 sm:grid-cols-2">{paperLinks.map(({ id, label, detail }) => <li key={id} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-bold">{label}</h3><p className="mt-3 text-sm text-slate-600">{detail}</p><Link href={`/mock-tests?exam=CDS&paper=${id}#available-mocks`} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">Explore {label} mocks</Link></li>)}</ul> : tests === null ? <p className="mt-4 rounded-xl border bg-white p-4">The live catalogue is temporarily unavailable. Check the test player for availability.</p> : tests.length === 0 ? <p className="mt-4 rounded-xl border bg-white p-4">No CDS full mocks are currently published.</p> : <ul className="mt-5 grid gap-4 sm:grid-cols-2">{tests.map(test => <li key={test.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-emerald-700">{free ? "Free · " : ""}{test.paper_id === "cds-english" ? "CDS English" : "CDS GK"}</p><h3 className="mt-2 text-xl font-bold">{test.title}</h3><p className="mt-3 text-sm text-slate-600">{test.expected_questions} questions · {Math.round(test.duration_seconds / 60)} min · {test.max_marks} marks</p><Link href={mockCatalogueHref(test.paper_id, test.id)} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">Attempt {test.paper_id === "cds-english" ? "CDS English" : "CDS GK"} mock</Link></li>)}</ul>}
            {tests === null && <Link href="/mock/cds-gk" className="mt-3 inline-flex min-h-11 items-center font-bold text-blue-700 underline">Check live mock catalogue</Link>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-black">CDS mock test pattern and marking scheme</h2>
            <dl className="mt-4 divide-y divide-slate-100">{[["Papers","General Knowledge, English"],["Duration","2 hours"],["Questions","120"],["Maximum marks","100"],["Correct answer","100/120 marks"],["Incorrect answer","One-third of the marks assigned to the question deducted"],["Unanswered","0 marks"]].map(([label,value]) => <div key={label} className="grid grid-cols-2 gap-4 py-3 text-sm"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}</dl>
            <p className="mt-3 text-sm text-slate-600">Check the official <a href="https://upsc.gov.in/" className="font-semibold text-blue-700 underline">UPSC notification</a> for the applicable examination rules. DP mocks are independent practice, not official UPSC papers.</p>
          </section>
          <section>
            <h2 className="text-2xl font-black">Attempt, analyse and revise</h2>
            <p className="mt-3 leading-7 text-slate-700">Take the timed mock without notes, examine incorrect answers and weak subjects, then revise using authentic previous-year questions before attempting again.</p>
            <div className="mt-4 flex flex-wrap gap-4"><Link href="/mock-tests/cds/sample-questions" className="font-semibold text-blue-700 underline">CDS sample questions with answers</Link><Link href="/pyqs/cds" className="font-semibold text-blue-700 underline">CDS previous year questions</Link><Link href="/exams/cds" className="font-semibold text-blue-700 underline">CDS exam guide</Link><Link href="/about" className="font-semibold text-blue-700 underline">About our preparation methodology</Link></div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-black">Frequently asked questions</h2><dl className="mt-4 space-y-5">{faqs.map(([q,a]) => <div key={q}><dt className="font-bold">{q}</dt><dd className="mt-1 text-sm leading-6 text-slate-700">{a}</dd></div>)}</dl></section>
          <p className="text-sm text-slate-600">Defence Pathshala is an independent preparation initiative built by an IIT Kanpur alumnus, CAPF AC AIR 163 and four-time CDS written qualifier. <Link href="/about" className="font-semibold text-blue-700 underline">Meet the founder.</Link></p>
        </div>
      </main>
    </>
  );
}
