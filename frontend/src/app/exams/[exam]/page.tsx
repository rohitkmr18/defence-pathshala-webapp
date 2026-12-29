import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { CDS_DIAGNOSTIC_HREF } from "@/lib/mock/cds-diagnostic";
import Image from "next/image";
import {
  slugToExam,
  getExamCoverage,
  getNdaPaperAvailability,
  examToSlug,
} from "@/lib/seo-data";
import Breadcrumbs from "@/components/public/Breadcrumbs";
import ScienceCourseLink from "@/components/learn/ScienceCourseLink";
import CapfExamGuide from "@/components/public/CapfExamGuide";
import NdaExamGuide from "@/components/public/NdaExamGuide";
import { CDS_GUIDE_SNIPPET, NDA_GUIDE_SNIPPET } from "@/lib/exam-guide-snippets";
import { BookOpen, Calendar, ChevronRight, CheckCircle2, Award, ArrowRight } from "lucide-react";


// CDS I 2027 dates and eligibility: UPSC Notice 04/2027, sections 1–3.
const CDS_EXAM_PAGE = "https://cms.upsc.gov.in/active-examinations/combined-defence-services-examination-i-2027/";
const CDS_NOTICE = "https://www.upsc.gov.in/uploads/2026/09/Notif-CDSE-I-27-Engl-02122027.pdf";
const CDS_APPLY = "https://upsconline.nic.in/";
const CDS_ARCHIVED_NOTICE = "https://www.upsc.gov.in/uploads/2026/06/Notif-CDS-II-2026-Engl-200526-1.pdf";
const CDS_CALENDAR = "https://cms.upsc.gov.in/examination-calendar/";
const CDS_FAQS = [
  { question: "What qualification is required for CDS I 2027?", answer: "IMA and OTA accept a recognised university degree or equivalent. INA accepts an engineering degree, or a BSc with Physics as a core or elective subject plus Physics and Maths at Class 12 level. AFA accepts a recognised degree with Physics and Maths at Class 12 level, or a Bachelor of Engineering." },
  { question: "Can a BA or BCom graduate apply for CDS without Class 12 Maths?", answer: "A recognised BA or BCom can meet the education requirement for IMA or OTA, provided you meet their other eligibility rules. It does not meet the INA requirement. For AFA, a non-BE degree must be backed by Physics and Mathematics at Class 12 level." },
  { question: "What is the CDS I 2027 age limit for IMA, INA, AFA and OTA?", answer: "The date-of-birth windows are inclusive: IMA and INA, 1 January 2004 to 1 January 2009; AFA, 1 January 2004 to 1 January 2008; OTA, 1 January 2003 to 1 January 2009. AFA candidates with a valid current DGCA commercial pilot licence may qualify from 1 January 2002, subject to the notification." },
  { question: "Can women apply for CDS I 2027, and which academy can they choose?", answer: "Yes. Under the CDS I 2027 notice, women applying through CDS can choose the Officers’ Training Academy (OTA), Chennai, for Short Service Commission (Non-Technical). The UPSC notice sets the education, age and marital-status conditions." },
  { question: "What is the CDS written exam pattern for IMA, INA, AFA and OTA?", answer: "IMA, INA and AFA have three objective papers: English, General Knowledge and Elementary Mathematics, for 300 marks in total. OTA has English and General Knowledge only, for 200 marks. Each paper lasts two hours and carries 100 marks." },
  { question: "When is the CDS I 2027 exam, and what is the last date to apply?", answer: "UPSC lists the CDS I 2027 written exam for 11 April 2027. The application deadline is 22 December 2026 at 6:00 pm IST." },
  { question: "Is Mathematics compulsory for CDS?", answer: "Elementary Mathematics is a written paper for IMA, INA and AFA, but not for the Officers' Training Academy (OTA) written examination." },
  { question: "Can final-year graduates apply for CDS?", answer: "Yes, eligible candidates in their final year or semester may apply, subject to the certificate and degree-proof deadlines in the specific UPSC notification." },
  { question: "Does CDS have negative marking?", answer: "Yes. For an incorrect objective answer, UPSC deducts one-third of the marks assigned to that question. Unanswered questions have no penalty." },
  { question: "What is the selection process after the CDS written exam?", answer: "Candidates who qualify the written examination are considered for the Services Selection Board (SSB) interview, followed by medical fitness assessment and merit-based admission subject to eligibility and vacancies." },
];
const CDS_ACADEMIES = [
  { name: "Indian Military Academy (IMA)", age: "19–24 years", dob: "1 Jan 2004 – 1 Jan 2009", archivedDob: "1 Jul 2003 – 1 Jul 2008", eligibility: "Unmarried men", qualification: "Recognised university degree or equivalent" },
  { name: "Indian Naval Academy (INA)", age: "19–24 years", dob: "1 Jan 2004 – 1 Jan 2009", archivedDob: "1 Jul 2003 – 1 Jul 2008", eligibility: "Unmarried men", qualification: "Engineering degree, OR BSc with Physics as core/elective and Physics + Mathematics at 10+2" },
  { name: "Air Force Academy (AFA)", age: "20–24 years (CPL relaxation may apply)", dob: "1 Jan 2004 – 1 Jan 2008; valid DGCA CPL: 1 Jan 2002 – 1 Jan 2008", archivedDob: "1 Jul 2003 – 1 Jul 2007; CPL: 1 Jul 2001 – 1 Jul 2007", eligibility: "Below age 25: unmarried; see notice for married candidates aged 25+", qualification: "Recognised degree with Physics + Mathematics at 10+2, OR Bachelor of Engineering" },
  { name: "Officers' Training Academy (OTA), Men", age: "19–25 years", dob: "1 Jan 2003 – 1 Jan 2009", archivedDob: "1 Jul 2002 – 1 Jul 2008", eligibility: "Unmarried men", qualification: "Recognised university degree or equivalent" },
  { name: "Officers' Training Academy (OTA), Women", age: "19–25 years", dob: "1 Jan 2003 – 1 Jan 2009", archivedDob: "1 Jul 2002 – 1 Jul 2008", eligibility: "Unmarried women and specified issueless widows/divorcees who have not remarried", qualification: "Recognised university degree or equivalent" },
];

function CdsEligibilityTable({ archived = false }: { archived?: boolean }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200" tabIndex={0}
      role="region" aria-label={archived ? "Archived CDS II 2026 eligibility table" : "CDS I 2027 eligibility table"}>
      <table className="min-w-[720px] w-full border-collapse text-left text-sm">
        <caption className="sr-only">{archived ? "CDS II 2026" : "CDS I 2027"} academy eligibility and qualifications</caption>
        <thead className="bg-slate-100 text-slate-900">
          <tr>{["Academy", "Age / date of birth", "Who can apply", "Educational qualification"].map((label) => (
            <th key={label} scope="col" className="border-b border-slate-200 p-4 font-bold">{label}</th>
          ))}</tr>
        </thead>
        <tbody>{CDS_ACADEMIES.map((academy) => (
          <tr key={academy.name} className="align-top even:bg-slate-50">
            <th scope="row" className="border-b border-slate-100 p-4 font-semibold text-slate-900">{academy.name}</th>
            <td className="border-b border-slate-100 p-4 text-slate-700">{academy.age}<span className="mt-1 block text-xs">{archived ? academy.archivedDob : academy.dob}</span></td>
            <td className="border-b border-slate-100 p-4 text-slate-700">{academy.eligibility}</td>
            <td className="border-b border-slate-100 p-4 text-slate-700">{academy.qualification}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

interface PageProps {
  params: Promise<{
    exam: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { exam } = await params;
  const examDb = slugToExam(exam);
  if (!examDb) return {};
  if (examDb === "NDA") return guideMetadata("nda", NDA_GUIDE_SNIPPET.title, NDA_GUIDE_SNIPPET.description);

  const coverage = await getExamCoverage(examDb);
  if (!coverage) return {};

  const title = coverage.slug === "cds" ? CDS_GUIDE_SNIPPET.title : coverage.slug === "capf" ? "CAPF AC Exam Guide: Eligibility, Syllabus, Pattern & PET" : `${coverage.fullTitle} | Exam Overview & Preparation Resources`;
  const description = coverage.slug === "cds" ? CDS_GUIDE_SNIPPET.description : coverage.slug === "capf" ? "Complete UPSC CAPF AC exam guide: 2026 age and degree eligibility, Paper I and II pattern, syllabus, PET, physical standards, interview and official links." : `${coverage.description} Understand the available year and subject coverage, explore the separate PYQ archive, or start focused practice on Defence Pathshala.`;

  return guideMetadata(coverage.slug, title, description);
}

function guideMetadata(slug: string, title: string, description: string): Metadata {
  const canonicalUrl = `https://www.defencepathshala.in/exams/${slug}`;
  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Defence Pathshala",
      images: ["/og-image.png"],
      type: "website",
    },
  };
}

export default async function ExamPublicPage({ params }: PageProps) {
  const { exam } = await params;
  const examDb = slugToExam(exam);
  if (!examDb) {
    notFound();
  }

  // The official NDA guide is editorial content, not a question archive.
  // Keep it accessible in environments where neither NDA paper is seeded.
  if (examDb === "NDA") {
    const papers = await getNdaPaperAvailability().catch(() => []);
    return <NdaExamGuide mathsAvailable={papers.some(p => p.tab === "nda-maths" && p.count > 0)}
      gatAvailable={papers.some(p => p.tab === "nda-gat" && p.count > 0)} />;
  }

  const coverage = await getExamCoverage(examDb);
  if (!coverage) {
    notFound();
  }

  if (coverage.slug === "capf") return <CapfExamGuide />;

  const minYear = Math.min(...coverage.years.map((y) => y.year));
  const maxYear = Math.max(...coverage.years.map((y) => y.year));
  const yearSpanText = minYear === maxYear ? `${minYear}` : `${minYear} – ${maxYear}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Examinations", href: "/exams" },
          { label: coverage.label },
        ]}
      />

      {coverage.slug === "cds" && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": "https://www.defencepathshala.in/exams/cds#webpage",
              url: "https://www.defencepathshala.in/exams/cds",
              name: CDS_GUIDE_SNIPPET.title,
              description: CDS_GUIDE_SNIPPET.description,
              isPartOf: { "@id": "https://www.defencepathshala.in/#website" },
              about: { "@type": "Thing", name: "Combined Defence Services Examination" },
              citation: [CDS_EXAM_PAGE, CDS_NOTICE, CDS_CALENDAR],
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.defencepathshala.in/" },
                { "@type": "ListItem", position: 2, name: "CDS Exam Guide", item: "https://www.defencepathshala.in/exams/cds" },
              ],
            },
            { "@type": "FAQPage", mainEntity: CDS_FAQS.map(({ question, answer }) => ({
              "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
            })) },
          ],
        }).replace(/</g, "\\u003c") }} />
      )}

      {coverage.slug === "cds" && (
        <section aria-labelledby="cds-guide-heading" className="mb-5 space-y-4">
          <h1 id="cds-guide-heading" className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">CDS I 2027 Exam Guide</h1>
          <p className="dp-description max-w-3xl text-sm leading-6 text-slate-700 sm:text-base">Check which CDS academy accepts your degree, the exact age limits for IMA, INA, AFA and OTA, and which written papers you need to take.</p>
          <section aria-labelledby="cds-current-cycle" className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
            <h2 id="cds-current-cycle" className="text-lg font-bold text-slate-900">CDS I 2027: Dates and application</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div><dt className="text-slate-600">Apply by</dt><dd className="font-semibold text-slate-900"><time dateTime="2026-12-22T18:00:00+05:30">22 December 2026, 6:00 pm IST</time></dd></div>
              <div><dt className="text-slate-600">Written examination</dt><dd className="font-semibold text-slate-900"><time dateTime="2027-04-11">11 April 2027</time></dd></div>
              <div><dt className="text-slate-600">Tentative vacancies</dt><dd className="font-semibold text-slate-900">451</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-blue-700">
              <a href="#eligibility" className="underline underline-offset-4">Check academy eligibility</a>
              <a href="#pattern" className="underline underline-offset-4">See written exam pattern</a>
              <a href={CDS_EXAM_PAGE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Official UPSC notice</a>
              <a href={CDS_APPLY} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Apply on UPSC</a>
            </div>
          </section>
          <a
            href="https://www.youtube.com/watch?v=DiBQTWLReGg"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Watch the Defence Pathshala CDS video on YouTube (opens in a new tab)"
            className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-sm focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-600"
          >
            <Image
              src="https://i.ytimg.com/vi/DiBQTWLReGg/hqdefault.jpg"
              alt="Defence Pathshala CDS video thumbnail"
              fill
              unoptimized
              priority
              sizes="(max-width: 768px) 100vw, 1152px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-black/10">
              <span className="flex h-14 w-20 items-center justify-center rounded-xl bg-red-600 text-white shadow-md transition group-hover:bg-red-700">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" /></svg>
              </span>
            </span>
          </a>
          <a href="https://www.youtube.com/watch?v=DiBQTWLReGg" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline">
            Watch on YouTube <ArrowRight className="h-4 w-4" />
          </a>
        </section>
      )}

      {coverage.slug !== "cds" && (
        <>
      {/* Shared archive-first hero, retained for other exams only */}
      <div className="relative isolate mb-8 overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brass-soft ring-1 ring-inset ring-white/15 mb-4">
          <Award className="h-3.5 w-3.5" />
          UPSC Defence Examination Portal
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {coverage.fullTitle}
        </h1>
        <p className="dp-description mt-4 text-base text-slate-300 leading-relaxed sm:text-lg max-w-3xl">
          {coverage.description}
        </p>

        {/* Quick stat cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Available PYQ Inventory
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {coverage.totalQuestions.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">Questions</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Eligible questions in the current archive; not complete paper coverage</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Coverage Timeline
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-brass-soft">
                {yearSpanText}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {coverage.years.length} years with available questions
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Syllabus Breadth
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {coverage.subjects.length}
              </span>
              <span className="text-xs text-slate-400">Key Subjects</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">Categorized by subject and topic</p>
          </div>
        </div>

        {/* Action button */}
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href={`/dashboard/practice?exam=${encodeURIComponent(coverage.exam)}`}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition active:scale-95"
          >
            Practice {coverage.label} Questions Now
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/pyqs/${coverage.slug}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-50 transition"
          >
            Explore PYQ Archive
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

        </>
      )}

      {coverage.slug === "cds" && (
        <div className="mb-10 space-y-10">
          <nav aria-label="CDS guide sections" className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="mb-3 text-sm font-bold text-slate-900">On this page</p>
            <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-blue-700">
              {[["overview","Overview"],["eligibility","Eligibility"],["pattern","Exam pattern"],["syllabus","Syllabus"],["selection","Selection"],["preparation","Preparation"],["cds-faq","FAQs"],["official-sources","Official sources"]].map(([id,label]) => (
                <a key={id} href={`#${id}`} className="rounded py-1 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{label}</a>
              ))}
            </div>
          </nav>
          <section id="overview" aria-labelledby="cds-overview-title" className="scroll-mt-24">
            <h2 id="cds-overview-title" className="text-2xl font-bold text-slate-900">What is the CDS examination?</h2>
            <p className="dp-description mt-3 max-w-4xl leading-7 text-slate-700">
              The Union Public Service Commission (UPSC) conducts the Combined Defence Services (CDS) examination for entry to the Indian Military Academy (IMA), Indian Naval Academy (INA), Air Force Academy (AFA) and Officers' Training Academy (OTA). The selection process combines an objective written examination with an SSB interview and medical assessment.
            </p>
          </section>
          <section id="eligibility" aria-labelledby="cds-eligibility-title" className="scroll-mt-24">
            <h2 id="cds-eligibility-title" className="text-2xl font-bold text-slate-900">CDS I 2027 eligibility by academy</h2>
            <p className="dp-description mt-2 text-sm leading-6 text-slate-600">Both endpoints of each birth-date range are inclusive. For AFA, the lower birth-date limit is relaxed only for holders of a valid, current Commercial Pilot Licence issued by DGCA (India).</p>
            <CdsEligibilityTable />
            <p className="dp-description mt-3 text-sm leading-6 text-slate-600"><strong>Final-year applicants:</strong> Check the notice for the certificate required at SSB and submit proof of passing by 13 November 2027 for AFA, 1 January 2028 for IMA and INA, or 1 April 2028 for OTA.</p>
            <p className="dp-description mt-3 text-sm leading-6 text-slate-600">Check the official notice for nationality, full marital-status and medical conditions, and document rules. Review your application before submitting: UPSC does not allow edits to a submitted application.</p>
            <a href={CDS_NOTICE} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-blue-700 underline">Read UPSC Notice 04/2027 (PDF)</a>
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
              <h3 className="font-bold text-slate-900">Practise after checking your eligibility</h3>
              <p className="dp-description mt-1 text-sm leading-6 text-slate-700">Start with targeted CDS GK practice or explore full-length General Knowledge and English mocks. Review the explanations and topics you missed after submitting.</p>
              <Link href={sectionalRuntime() ? CDS_DIAGNOSTIC_HREF : "/mock-tests/cds"} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700">
                {sectionalRuntime() ? "Try the 25-question CDS GK diagnostic" : "Explore CDS mock tests"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <details className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <summary className="cursor-pointer font-semibold text-slate-900">Archived eligibility: CDS II 2026</summary>
              <p className="dp-description mt-2 text-sm leading-6 text-slate-600">For reference only. Do not use these birth-date windows for CDS I 2027.</p>
              <CdsEligibilityTable archived />
              <a href={CDS_ARCHIVED_NOTICE} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-blue-700 underline">Archived CDS II 2026 notification (PDF)</a>
            </details>
          </section>
          <section id="pattern" aria-labelledby="cds-pattern-title" className="scroll-mt-24">
            <h2 id="cds-pattern-title" className="text-2xl font-bold text-slate-900">CDS written exam pattern</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[{heading:"IMA / INA / AFA",papers:["English — 100 marks, 2 hours","General Knowledge — 100 marks, 2 hours","Elementary Mathematics — 100 marks, 2 hours"],total:"300 written marks + 300 SSB marks"},{heading:"OTA",papers:["English — 100 marks, 2 hours","General Knowledge — 100 marks, 2 hours"],total:"200 written marks + 200 SSB marks"}].map(p=><div key={p.heading} className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="text-lg font-bold text-slate-900">{p.heading}</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">{p.papers.map(q=><li key={q}>{q}</li>)}</ul><p className="dp-description mt-4 text-sm font-bold text-blue-700">{p.total}</p></div>)}
            </div>
            <p className="dp-description mt-4 text-sm leading-6 text-slate-700"><strong>Marking:</strong> Objective-type questions. Incorrect answers incur a penalty of one-third of the question's marks; unanswered questions have no penalty. GK and Mathematics papers are bilingual (English/Hindi); calculators are not permitted. UPSC may prescribe paper-wise qualifying marks.</p>
          </section>
          <section id="syllabus" aria-labelledby="cds-syllabus-title" className="scroll-mt-24">
            <h2 id="cds-syllabus-title" className="text-2xl font-bold text-slate-900">CDS syllabus at a glance</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[{name:"English",content:"Comprehension of English and effective use of words; UPSC tests understanding and workmanlike usage."},{name:"General Knowledge",content:"Current events, everyday science, Indian history and geography. Practice across polity, economy and other GK areas as supporting preparation, not as a claim of separately fixed UPSC syllabus weightage."},{name:"Elementary Mathematics",content:"Matriculation-level arithmetic, number systems, algebra, trigonometry, geometry, mensuration and statistics."}].map(s=><div key={s.name} className="rounded-xl border border-slate-200 p-5"><h3 className="font-bold text-slate-900">{s.name}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{s.content}</p></div>)}
            </div>
            <p className="dp-description mt-3 text-sm text-slate-600">The detailed UPSC Mathematics subtopics are in Appendix I of the official notification. OTA candidates do not take the Mathematics written paper.</p>
          </section>
          <ScienceCourseLink exam="CDS" className="" />
          <section id="selection" aria-labelledby="cds-selection-title" className="scroll-mt-24">
            <h2 id="cds-selection-title" className="text-2xl font-bold text-slate-900">Selection process</h2>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Apply to UPSC and satisfy academy eligibility","Clear the objective written examination","Attend SSB intelligence and personality assessment","Meet medical standards and final merit / vacancy requirements"].map((s,i)=><li key={s} className="rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700"><span className="mb-2 block text-lg font-extrabold text-blue-700">{String(i+1).padStart(2,"0")}</span>{s}</li>)}</ol>
            <p className="dp-description mt-3 text-sm text-slate-600">SSB and medical guidelines must be consulted in the current UPSC notice and service-specific instructions; written qualification alone does not secure admission.</p>
          </section>
          <section id="preparation" aria-labelledby="cds-preparation-title" className="scroll-mt-24">
            <h2 id="cds-preparation-title" className="text-2xl font-bold text-slate-900">How to prepare with Defence Pathshala</h2>
            <p className="dp-description mt-3 max-w-4xl text-sm leading-7 text-slate-700">First identify your intended academy and written papers. Read the official syllabus, solve authentic previous-year questions by paper and topic, analyse errors and practise under timed conditions. OTA aspirants should prioritize English and GK, while IMA/INA/AFA aspirants must also prepare Mathematics.</p>
            <div className="mt-4 flex flex-wrap gap-3"><Link href="/pyqs/cds" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">Browse the CDS PYQ archive</Link><Link href="/dashboard/practice?exam=CDS" className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50">Start CDS practice</Link></div>
          </section>
          <section id="cds-faq" aria-labelledby="cds-faq-title" className="scroll-mt-24">
            <h2 id="cds-faq-title" className="text-2xl font-bold text-slate-900">Frequently asked questions</h2>
            <p className="dp-description mt-2 text-sm text-slate-600">Eligibility and dates below refer to CDS I 2027. <a href={CDS_NOTICE} className="font-semibold text-blue-700 underline">Read the official UPSC notification</a>.</p>
            <div className="mt-4 space-y-3">{CDS_FAQS.map((f, index)=><details open={index === 0} key={f.question} className="group rounded-xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{f.question}</summary><p className="dp-description mt-3 text-sm leading-6 text-slate-700">{f.answer}</p></details>)}</div>
          </section>
          <section id="official-sources" aria-labelledby="cds-sources-title" className="scroll-mt-24 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 id="cds-sources-title" className="text-xl font-bold text-slate-900">Official UPSC sources</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-blue-700"><li><a className="underline" href={CDS_EXAM_PAGE} target="_blank" rel="noopener noreferrer">UPSC CDS I 2027 examination page</a></li><li><a className="underline" href={CDS_NOTICE} target="_blank" rel="noopener noreferrer">CDS I 2027 notification (PDF): eligibility, pattern, syllabus and medical standards</a></li><li><a className="underline" href={CDS_CALENDAR} target="_blank" rel="noopener noreferrer">UPSC examination calendar — forthcoming CDS dates</a></li><li><a className="underline" href="https://www.upsc.gov.in/examinations/previous-question-papers" target="_blank" rel="noopener noreferrer">Official UPSC previous question papers</a></li></ul>
            <p className="dp-description mt-3 text-xs leading-5 text-slate-600">Guide reviewed against UPSC sources on 7 December 2026. For an application, the current cycle's UPSC notification overrides this educational summary.</p>
          </section>
        </div>
      )}

      <section aria-labelledby="exam-overview-vs-pyq" className="mb-8 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-7">
        <h2 id="exam-overview-vs-pyq" className="text-xl font-bold text-slate-900">
          Exam overview or previous year questions?
        </h2>
        <p className="dp-description mt-2 max-w-3xl text-sm leading-6 text-slate-700">
          This page summarises the {coverage.label} preparation resources and currently available question coverage.
          To browse individual papers, years, subjects and questions, visit the dedicated {" "}
          <Link href={`/pyqs/${coverage.slug}`} className="font-semibold text-blue-800 underline underline-offset-2">
            {coverage.label} previous year question (PYQ) archive
          </Link>.
          A listed year does not imply that a complete official paper or answer key is available.
        </p>
      </section>

      {coverage.slug !== "cds" && (<>
      {/* Year-by-Year Archive Grid */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {coverage.label} Previous Year Questions by Year
            </h2>
            <p className="dp-description text-sm text-slate-500 mt-1">
              Select a year to review subject-level breakdown and question distribution.
            </p>
          </div>
          <Link
            href={`/pyqs/${coverage.slug}`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {coverage.years.map((y) => (
            <Link
              key={y.year}
              href={`/pyqs/${coverage.slug}/${y.year}`}
              className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-500 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition">
                  {y.year}
                </span>
                <Calendar className="h-5 w-5 text-slate-400 group-hover:text-blue-500 transition" />
              </div>
              <div className="mt-3 text-xs font-semibold text-slate-500">
                {y.count.toLocaleString()} Questions
              </div>
              <div className="mt-4 flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                Explore Year <ChevronRight className="h-3 w-3 ml-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Subject Coverage Grid */}
      <section className="mb-12">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Subject-Wise Question Distribution
          </h2>
          <p className="dp-description text-sm text-slate-500 mt-1">
            Subjects represented in the currently available {coverage.label} question archive.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {coverage.subjects.map((sub) => (
            <Link
              key={sub.slug}
              href={`/pyqs/${coverage.slug}/${sub.slug}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-500 hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                    {sub.subject}
                  </h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {sub.count}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Question availability varies by year and subject
                </p>
              </div>
              <div className="mt-4 flex items-center text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                Explore {sub.subject} PYQs <ChevronRight className="h-3 w-3 ml-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      </>)}

      {/* Bottom Practice CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Ready to test your knowledge on {coverage.label}?
          </h2>
          <p className="dp-description mt-2 text-sm text-blue-200 max-w-xl">
            Browse the available previous-year questions, choose a topic drill and review your performance. Answer and explanation verification may vary by question.
          </p>
        </div>
        <Link
          href={`/dashboard/practice?exam=${encodeURIComponent(coverage.exam)}`}
          className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-900 shadow-lg hover:bg-blue-50 transition active:scale-95"
        >
          Launch Practice Mode
        </Link>
      </div>
    </div>
  );
}

