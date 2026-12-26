/**
 * What the course pages say to search engines and AI answers: facts, FAQs and structured data.
 * The page and its JSON-LD read the same strings from here, so they can never disagree.
 * Everything is derived from the catalogue or counted in the question bank: no invented claims.
 */
import { COMBO, COMBO_SEPARATE_PAISE, COURSES, COURSE_PRICE_PAISE, rupees, sheetsLine, type CatalogueCourse, type CourseSku } from "./catalogue";
import { SITE_URL } from "@/lib/seo-metadata";
import { ORGANIZATION_ID } from "@/lib/seo-schema";

export type Faq = { q: string; a: string };
export const EXAMS_TEXT = "NDA, CDS, CAPF and AFCAT";

/**
 * Science questions in the previous papers on the site, by topic tag. Whole papers, counted on
 * 25 December 2026 (v_dp_question_intelligence_v2, content_eligible). Recount when a new paper is added.
 */
export const SCIENCE_PYQS = {
  nda: { exam: "NDA", paper: "NDA General Ability Test", papers: 10, years: "2022 to 2026", marksPerPaper: 600, questionsPerPaper: 150, marksPerQuestion: 4, physics: 243, chemistry: 150, biology: 101 },
  cds: { exam: "CDS", paper: "CDS General Knowledge", papers: 14, years: "2020 to 2026", marksPerPaper: 100, questionsPerPaper: 120, marksPerQuestion: 100 / 120, physics: 135, chemistry: 134, biology: 135 },
  capf: { exam: "CAPF AC", paper: "CAPF AC Paper I", papers: 7, years: "2020 to 2026", marksPerPaper: 250, questionsPerPaper: 125, marksPerQuestion: 2, physics: 66, chemistry: 63, biology: 66 },
} as const;
type ExamKey = keyof typeof SCIENCE_PYQS;
const EXAM_KEYS = Object.keys(SCIENCE_PYQS) as ExamKey[];
const PAPERS = EXAM_KEYS.reduce((n, k) => n + SCIENCE_PYQS[k].papers, 0);

/** Average questions in one paper: one subject, or all three together. */
export function perPaper(exam: ExamKey, sku?: CourseSku): number {
  const row = SCIENCE_PYQS[exam];
  return (sku ? row[sku] : row.physics + row.chemistry + row.biology) / row.papers;
}
const marks = (exam: ExamKey, sku?: CourseSku) => Math.round(perPaper(exam, sku) * SCIENCE_PYQS[exam].marksPerQuestion);
const COUNTED = `This is the average across the ${PAPERS} papers in our question bank, by our topic tags: 10 NDA papers (2022 to 2026), 14 CDS and 7 CAPF AC (2020 to 2026).`;

/** Rows of the "questions per paper" table, one decimal so the subjects add up. */
export const weightageRows = () => [
  ...COURSES.map((c) => ({ label: c.title, cells: EXAM_KEYS.map((k) => perPaper(k, c.sku).toFixed(1)) })),
  { label: "All three", cells: EXAM_KEYS.map((k) => perPaper(k).toFixed(1)) },
  { label: "Marks", cells: EXAM_KEYS.map((k) => `about ${marks(k)} of ${SCIENCE_PYQS[k].marksPerPaper}`) },
];
export const WEIGHTAGE_HEADS = EXAM_KEYS.map((k) => SCIENCE_PYQS[k].paper);
export const WEIGHTAGE_NOTE = `${COUNTED} Past counts show what has been asked, not what the next paper will ask.`;

/** "About 2 minutes": the average video in the course. */
export const lessonLength = (c: CatalogueCourse) => `${Math.round(c.stats.minutes / c.stats.videos)} minutes`;
/** Teaching modules, without the revision-only one at the end. */
const teaching = (c: CatalogueCourse) => c.modules.filter((m) => m.minutes > 0);
const testsLine = (c: CatalogueCourse) => (c.oneTest ? "A graded test and a course final" : "Graded module tests and a course final");

export const courseTitle = (c: CatalogueCourse) => `${c.title} course for ${EXAMS_TEXT}`;
export const courseDescription = (c: CatalogueCourse) =>
  `${courseTitle(c)}: ${c.stats.videos} short video lessons, revision sheets and ${c.stats.mcqs} MCQs. ${rupees(c.pricePaise)} for ${c.accessDays} days, first lesson free.`;

export const HUB_TITLE = `Science courses for ${EXAMS_TEXT}`;
export const hubDescription = () =>
  `Physics, Chemistry and Biology courses for ${EXAMS_TEXT}. Short video lessons, revision sheets and MCQs. ${rupees(COURSE_PRICE_PAISE)} each, first lesson free.`;

/** The course in ten lines, for a buyer in a hurry and for anything that quotes the page. */
export const courseFacts = (c: CatalogueCourse): [string, string][] => [
  ["Exams", "NDA, CDS, CAPF AC and AFCAT"],
  ["Price", `${rupees(c.pricePaise)}, paid once`],
  ["Access", `${c.accessDays} days from payment`],
  ["Video lessons", `${c.stats.videos}, about ${lessonLength(c)} each (${c.stats.minutes} minutes in total)`],
  ["Revision", sheetsLine(c)],
  ["Practice", `${c.stats.mcqs} MCQs with explanations`],
  ["Tests", testsLine(c)],
  ["Free to try", "The trailer and all of lesson 1, no sign-in"],
];

export function courseFaqs(c: CatalogueCourse): Faq[] {
  const n = (k: ExamKey) => Math.round(perPaper(k, c.sku));
  const others = COMBO.courses.length;
  return [
    {
      q: `How many ${c.title} questions come in NDA, CDS and CAPF?`,
      a: `About ${n("nda")} in each NDA General Ability Test, ${n("cds")} in each CDS General Knowledge paper and ${n("capf")} in each CAPF AC Paper I. ${COUNTED} An NDA GAT question carries 4 marks, so ${c.title} is worth about ${marks("nda", c.sku)} of the 600 GAT marks. AFCAT asks General Science inside General Awareness.`,
    },
    {
      q: `What does the ${c.title} course cover?`,
      a: `${teaching(c).map((m) => `${m.title} (${m.blurb.charAt(0).toLowerCase()}${m.blurb.slice(1)})`).join("; ")}.`,
    },
    {
      q: `How much does the ${c.title} course cost?`,
      a: `${rupees(c.pricePaise)}, paid once, for ${c.accessDays} days of access. All ${others === 3 ? "three" : others} science courses together cost ${rupees(COMBO.pricePaise)} instead of ${rupees(COMBO_SEPARATE_PAISE)}, if you don’t already have one of them.`,
    },
    {
      q: "Do I need a science background?",
      a: `No. Lessons start from the basic idea, beginning with “${c.modules[0].lessons[0]}”. That lesson is free, so you can check the level before you pay.`,
    },
    { q: "Can I try it first?", a: "Yes. The trailer and the whole first lesson are free: its video, revision sheet and practice quiz. No sign-in needed." },
    { q: "Is there a separate course for NDA and CDS?", a: `No. One course covers ${EXAMS_TEXT}, so you buy it once.` },
    { q: "Is this a complete textbook course?", a: "It is a concept and revision course: short lessons on what the exams ask, then lots of practice. Use it alongside PYQ Drill and the full mocks." },
    { q: "How long do I keep access?", a: `${c.accessDays} days from the day you pay. Your progress is saved on your account.` },
    { q: "How do I pay?", a: "UPI, card or net banking through Razorpay. The course opens as soon as the payment is confirmed." },
    { q: "What is your refund policy?", a: "Once you have access to the course, we don’t offer refunds if you change your mind. If you were charged twice or paid but didn’t get access, contact support so we can review it. This does not affect your rights under applicable law." },
  ];
}

export const hubFaqs = (): Faq[] => [
  {
    q: "How many science questions come in NDA, CDS and CAPF?",
    a: `Physics, Chemistry and Biology together make up about ${Math.round(perPaper("nda"))} of the 150 questions in the NDA General Ability Test, ${Math.round(perPaper("cds"))} of 120 in CDS General Knowledge and ${Math.round(perPaper("capf"))} of 125 in CAPF AC Paper I. ${COUNTED}`,
  },
  {
    q: "Which science course should I start with?",
    a: `For NDA, Physics: it has the most questions, about ${Math.round(perPaper("nda", "physics"))} in each paper against ${Math.round(perPaper("nda", "chemistry"))} in Chemistry and ${Math.round(perPaper("nda", "biology"))} in Biology. In CDS and CAPF the three are close to equal, so start with the one you find hardest.`,
  },
  {
    q: "How much do the courses cost?",
    a: `${rupees(COURSE_PRICE_PAISE)} each, or ${rupees(COMBO.pricePaise)} for all three if you don’t already have one of them. Both are one-time payments for ${COMBO.accessDays} days of access.`,
  },
  { q: "Can I try a lesson before I pay?", a: "Yes. In each course the trailer and the whole first lesson are free: its video, revision sheet and practice quiz. No sign-in needed." },
];

/** Free revision for the same subject: links a reader can use without buying anything. */
const TOPIC_SLUG: Record<CourseSku, string> = { physics: "physics", chemistry: "chemistry", biology: "biology-life-sciences" };
export const freePractice = (c: CatalogueCourse) => [
  ...EXAM_KEYS.map((k) => ({ href: `/pyqs/${k}/science-technology/${TOPIC_SLUG[c.sku]}`, label: `${SCIENCE_PYQS[k].exam} ${c.title} PYQs` })),
  { href: `/library/${c.sku}-decoded`, label: `${c.title} Decoded, free eBook` },
];
/** The course that teaches a PYQ topic page, matched on its web address. */
export const courseForTopic = (topicSlug: string) => COURSES.find((c) => TOPIC_SLUG[c.sku] === topicSlug);

// ─── Structured data ─────────────────────────────────────────────────────────

const HUB_URL = `${SITE_URL}/learn/courses`;
const courseUrl = (c: CatalogueCourse) => `${HUB_URL}/${c.sku}`;
const provider = { "@type": "EducationalOrganization", "@id": ORGANIZATION_ID, name: "Defence Pathshala", url: SITE_URL };
const faqPage = (id: string, faqs: Faq[]) => ({
  "@type": "FAQPage", "@id": `${id}#faq`,
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
const crumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});

function courseNode(c: CatalogueCourse) {
  return {
    "@type": "Course", "@id": `${courseUrl(c)}#course`, url: courseUrl(c),
    name: courseTitle(c), description: courseDescription(c), provider,
    about: c.title, teaches: c.outcomes,
    offers: { "@type": "Offer", url: courseUrl(c), price: c.pricePaise / 100, priceCurrency: "INR", category: "Paid" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${c.stats.minutes}M` },
    syllabusSections: c.modules.map((m) => ({ "@type": "Syllabus", name: m.title, description: m.lessons.join(", ") })),
  };
}

export const courseSchema = (c: CatalogueCourse) => ({
  "@context": "https://schema.org",
  "@graph": [
    courseNode(c),
    crumbs([["Home", SITE_URL], ["Courses", HUB_URL], [c.title, courseUrl(c)]]),
    faqPage(courseUrl(c), courseFaqs(c)),
  ],
});

/** Google shows a course list only for three or more courses, each with its own page. */
export const hubSchema = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "ItemList", "@id": `${HUB_URL}#courses`, name: HUB_TITLE, numberOfItems: COURSES.length, itemListElement: COURSES.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: courseUrl(c), name: courseTitle(c) })) },
    crumbs([["Home", SITE_URL], ["Courses", HUB_URL]]),
    faqPage(HUB_URL, hubFaqs()),
  ],
});
