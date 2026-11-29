export interface FAQItem {
  question: string;
  answer: string;
}

// Each answer is self-contained (no "see above") so search snippets and AI answers can quote it as is.
// Keep these facts in step with the product: coverage counts come from the live question bank.
export const HOME_FAQS: FAQItem[] = [
  {
    question: "What is Defence Pathshala?",
    answer:
      "Defence Pathshala is a free online preparation platform for UPSC CDS, CAPF AC, NDA and AFCAT. It combines topic-wise previous year question (PYQ) practice, timed full-length past papers, original DP mock tests and post-test analysis that shows where you lost marks and what to revise next.",
  },
  {
    question: "Is Defence Pathshala free to use?",
    answer:
      "Yes. Topic-wise PYQ practice is free and opens without an account. Full-length past papers and DP mock tests are also free; you sign in only so that your answers, scores and analysis are saved and you can resume an attempt on any device.",
  },
  {
    question: "Which exams and previous year papers can I practise?",
    answer:
      "CDS General Knowledge, English and Elementary Mathematics from 2020 to 2026 (both CDS I and CDS II), CAPF AC Paper I from 2020 to 2026, and NDA Mathematics and General Ability Test from 2024 to 2026 — over 7,000 previous year questions in total, each tagged by subject and topic. AFCAT has its own full-length mock tests.",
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
    question: "Who built Defence Pathshala?",
    answer:
      "Defence Pathshala was founded by Rohit Kumar, an IIT Kanpur graduate who secured AIR 163 in UPSC CAPF AC and serves as an Assistant Commandant in the Border Security Force. He cleared the CDS written exam four times, and the platform is built around how he prepared for these exams.",
  },
  {
    question: "How should I use PYQs and mock tests to prepare for CDS?",
    answer:
      "Start with topic-wise PYQs to learn what UPSC repeatedly asks, then take one timed full-length paper a week under exam conditions. After each attempt, use the analysis to revise your weakest topics and to cut negative marking on questions you were unsure of, before moving on to the next mock.",
  },
  {
    question: "Can I clear CDS or CAPF AC with self-study, without coaching?",
    answer:
      "Many candidates do. What self-study needs is the right syllabus focus, regular timed practice and honest feedback on mistakes. Defence Pathshala provides all three for free: PYQs organised by topic, exam-pattern mocks with negative marking, and analysis that turns each attempt into a revision plan.",
  },
];
