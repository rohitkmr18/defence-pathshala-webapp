export interface FAQItem {
  question: string;
  answer: string;
}

/** Live figures the answers quote. Read from the same data as the rest of the page, never typed in. */
export interface HomeFacts {
  total: number | null;
  /** Cheapest coin pack, as a rupee label. */
  pack: string | null;
  /** First and last year in the bank, by exam slug. */
  years: Record<string, [number, number]>;
}
export const span = (years?: [number, number]) => (years ? ` from ${years[0]} to ${years[1]}` : "");

// Each answer is self-contained (no "see above") so search snippets and AI answers can quote it as is.
// Keep these facts in step with the product.
const HOME_FAQS = ({ total, pack, years }: HomeFacts): FAQItem[] => [
  {
    question: "What is Defence Pathshala?",
    answer:
      "Defence Pathshala is an online preparation platform for UPSC CDS, CAPF AC, NDA and AFCAT. It combines topic-wise previous year question (PYQ) practice, timed full-length past papers, original DP mock tests and post-test analysis that shows where you lost marks and what to revise next.",
  },
  {
    question: "Is Defence Pathshala free to use?",
    answer:
      `PYQ practice and past papers are free, and so is your first full mock. Topic-wise PYQ practice opens without an account, and full-length past papers are also free. Original DP full mocks and sectional tests unlock with coins: every new account gets 30 welcome coins, enough for one full mock, and coin packs start at ${pack ?? "₹99"}. Sign in to save your attempts and open them on another device.`,
  },
  {
    question: "Which exams and previous year papers can I practise?",
    answer:
      `CDS General Knowledge, English and Elementary Mathematics${span(years.cds)} (both CDS I and CDS II), CAPF AC Paper I${span(years.capf)}, and NDA Mathematics and General Ability Test${span(years.nda)}. ${total ? `That is ${total.toLocaleString("en-IN")} previous year questions in total, each` : "Each question is"} tagged by subject and topic. AFCAT has its own full-length mock tests.`,
  },
  {
    question: "Are the CDS mock tests on the actual UPSC pattern?",
    answer:
      "Yes. Each DP CDS GK and CDS English mock has 120 questions for 100 marks in 2 hours, with +0.83 for a correct answer and −0.28 for a wrong one, exactly as in the UPSC CDS exam. The topic mix is built from an analysis of recent CDS papers, and every question is original, not a repeated PYQ.",
  },
  {
    question: "How are the answers and explanations checked?",
    answer:
      "Wherever UPSC has released its official answer key, that key is recorded as the answer. Where it has not, answers are solved independently by advanced AI models, matched against the other published answer keys, and every disagreement is reviewed and settled by the founder. Questions UPSC cancelled are never scored as official PYQs: they are left out of full-paper practice, and some are corrected and offered as clearly labelled DP-adapted questions.",
  },
  {
    question: "What does the analysis after a mock test show?",
    answer:
      "As soon as you submit a Defence Pathshala mock, you get a full debrief: your score under the exact UPSC marking scheme, accuracy, how many questions you attempted, time used and average seconds per question, the marks you lost to negative marking, a subject-wise and difficulty-wise breakdown, a map of every question, and a filtered review of wrong, skipped and marked questions with explanations.",
  },
  {
    question: "What is on my personalised dashboard?",
    answer:
      "Your dashboard brings every practice session and mock together. It shows your next recommended action, the weak areas that keep recurring across attempts, your mock score and accuracy trends, the session you can continue, your target exam and year, and a Mistakes Vault where every PYQ you got wrong waits until you understand, re-practise and resolve it.",
  },
  {
    question: "Who built Defence Pathshala?",
    answer:
      "Defence Pathshala was built by its co-founders, Rohit Kumar and Muskan Kaim. Rohit is an IIT Kanpur graduate who secured AIR 163 in UPSC CAPF AC and cleared the CDS written exam four times. The platform is built around how he prepared for these exams. Muskan runs it day to day.",
  },
  {
    question: "How should I use PYQs and mock tests to prepare for CDS?",
    answer:
      "Start with topic-wise PYQs to learn what UPSC repeatedly asks, then take one timed full-length paper a week under exam conditions. After each attempt, use the analysis to revise your weakest topics and to cut negative marking on questions you were unsure of, before moving on to the next mock.",
  },
  {
    question: "Can I clear CDS or CAPF AC with self-study, without coaching?",
    answer:
      "Many candidates do. What self-study needs is the right syllabus focus, regular timed practice and honest feedback on mistakes. Defence Pathshala offers free PYQs organised by topic, plus coin-unlocked mock tests with negative marking and analysis that turns each attempt into a revision plan.",
  },
];

/** Landing FAQs, plus one on the courses while they are on sale. Every fact comes from the course catalogue. */
export function homeFaqs(courses: { price: string; accessDays: number; combo: { price: string } } | null, facts: HomeFacts): FAQItem[] {
  const all = HOME_FAQS(facts);
  if (!courses) return all;
  return [
    ...all.slice(0, 2),
    {
      question: `What do I get in the ${courses.price} science courses?`,
      answer: `Defence Pathshala has a Physics, a Chemistry and a Biology course for NDA, CDS, CAPF and AFCAT. Each one has short animated video lessons, a revision sheet and exam-style MCQs with explanations. A course costs ${courses.price} once and stays open for ${courses.accessDays} days. All three together cost ${courses.combo.price}. The trailer and the whole first lesson are free, with no sign-in, so you can try it before you pay.`,
    },
    ...all.slice(2),
  ];
}
