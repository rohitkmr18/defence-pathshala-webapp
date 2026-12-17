/**
 * Public sample questions for the AFCAT sample-questions page.
 * All twenty come from AFCAT Full Mock 01 (code AFCAT-FM01-V2), an original Defence Pathshala paper that is
 * RETIRED and shares no question with any published AFCAT mock, so no paid mock content is exposed.
 * Each answer was re-checked by hand for this page. Time-sensitive current affairs items were left out.
 */
import type { PublicSampleQuestion } from "@/lib/mock/public-sample-question";

const src = (n: number) => `Defence Pathshala AFCAT practice paper, Q.${n}`;

export type AfcatSampleSection = { id: string; name: string; intro: string; questions: PublicSampleQuestion[] };

export const AFCAT_SAMPLE_SECTIONS: AfcatSampleSection[] = [
  {
    id: "general-awareness",
    name: "General Awareness",
    intro: "History, polity, science, economy and defence, the static topics AFCAT asks every cycle.",
    questions: [
      { id: "AFCAT-FM01-01", source: src(1), subject: "History",
        question: "The Doctrine of Lapse was introduced by:",
        options: ["Lord Wellesley", "Lord Cornwallis", "Lord Dalhousie", "Lord Bentinck"], answer: 2,
        explanation: "Lord Dalhousie (Governor-General 1848-56) used the Doctrine of Lapse to annex states such as Satara, Jhansi and Nagpur." },
      { id: "AFCAT-FM01-07", source: src(7), subject: "Polity",
        question: "Fundamental Duties were added to the Constitution by the:",
        options: ["24th Amendment", "42nd Amendment", "44th Amendment", "52nd Amendment"], answer: 1,
        explanation: "The 42nd Amendment (1976) inserted Part IV-A (Article 51A) on Fundamental Duties." },
      { id: "AFCAT-FM01-11", source: src(11), subject: "Science",
        question: "Which of the following vitamins is fat-soluble?",
        options: ["Vitamin C", "Vitamin B12", "Vitamin K", "Vitamin B1"], answer: 2,
        explanation: "Vitamins A, D, E and K are fat-soluble. Vitamin C and the B group are water-soluble." },
      { id: "AFCAT-FM01-15", source: src(15), subject: "Economy",
        question: "IDBI (Industrial Development Bank of India) was established in:",
        options: ["1949", "1955", "1964", "1969"], answer: 2,
        explanation: "IDBI was set up in 1964 as a subsidiary of the RBI to finance industrial development." },
      { id: "AFCAT-FM01-20", source: src(20), subject: "Defence and Aviation",
        question: "The only IAF officer to receive the Param Vir Chakra is:",
        options: ["Flying Officer Nirmal Jit Singh Sekhon", "Sqn Ldr Ajjamada Devayya", "Wg Cdr Rakesh Sharma", "Gp Capt Varun Singh"], answer: 0,
        explanation: "Fg Offr N. J. S. Sekhon was awarded the PVC posthumously for defending Srinagar airfield in December 1971." },
    ],
  },
  {
    id: "english",
    name: "English",
    intro: "Error spotting, fill in the blanks, antonyms, idioms and sentence arrangement.",
    questions: [
      { id: "AFCAT-FM01-37", source: src(37), subject: "Error Detection",
        question: "Identify the part of the sentence that contains an error. Choose (D) if there is no error.\n(A) If I would have known / (B) the truth, I would have / (C) acted differently. / (D) No error",
        options: ["If I would have known", "the truth, I would have", "acted differently.", "No error"], answer: 0,
        explanation: "A third conditional uses the past perfect in the if-clause: 'If I had known…'" },
      { id: "AFCAT-FM01-40", source: src(40), subject: "Sentence Completion",
        question: "Despite repeated warnings, the cadet persisted ____ his careless habits.",
        options: ["in", "on", "with", "at"], answer: 0,
        explanation: "'Persist' takes 'in' for a habit (persist in a habit) and 'with' for an effort. With 'habits', 'persisted in' is the standard choice." },
      { id: "AFCAT-FM01-48", source: src(48), subject: "Antonyms",
        question: "Choose the word most nearly OPPOSITE in meaning to OBDURATE:",
        options: ["Stubborn", "Yielding", "Callous", "Unrelenting"], answer: 1,
        explanation: "Obdurate means stubbornly refusing to change, so yielding is its opposite. The other three are close to its meaning." },
      { id: "AFCAT-FM01-51", source: src(51), subject: "Idioms and Phrases",
        question: "Choose the meaning of the idiom: To cut the Gordian knot",
        options: ["To solve a hard problem by a bold stroke", "To tie a knot", "To end a friendship", "To cut a rope"], answer: 0,
        explanation: "From Alexander's legendary cutting of the Gordian knot: a bold, direct solution to an intricate problem." },
      { id: "AFCAT-FM01-54", source: src(54), subject: "Sentence Rearrangement",
        question: "Arrange P, Q, R, S in a logical order.\nP: The pilot signalled the tower.\nQ: A warning light flashed on the console.\nR: The aircraft landed safely.\nS: He was asked to divert to the nearest airfield.",
        options: ["PQSR", "QPSR", "QSPR", "SQPR"], answer: 1,
        explanation: "The warning light flashes (Q), the pilot signals the tower (P), he is told to divert (S), and the aircraft lands safely (R)." },
    ],
  },
  {
    id: "numerical-ability",
    name: "Numerical Ability",
    intro: "Percentages, speed, interest and probability at AFCAT difficulty.",
    questions: [
      { id: "AFCAT-FM01-57", source: src(57), subject: "Percentages",
        question: "Two successive discounts of 10% and 20% equal a single discount of:",
        options: ["30%", "28%", "25%", "32%"], answer: 1,
        explanation: "1 − 0.9 × 0.8 = 0.28, that is 28%." },
      { id: "AFCAT-FM01-62", source: src(62), subject: "Time, Speed and Distance",
        question: "A man covers half a distance at 40 km/h and the rest at 60 km/h. His average speed is:",
        options: ["50 km/h", "48 km/h", "52 km/h", "45 km/h"], answer: 1,
        explanation: "For equal distances, average speed = 2 × 40 × 60 ÷ (40 + 60) = 48 km/h." },
      { id: "AFCAT-FM01-65", source: src(65), subject: "Compound Interest",
        question: "Compound interest on ₹10,000 at 10% per annum for 2 years is:",
        options: ["₹2,000", "₹2,100", "₹2,200", "₹2,050"], answer: 1,
        explanation: "10,000 × (1.1² − 1) = 10,000 × 0.21 = ₹2,100." },
      { id: "AFCAT-FM01-73", source: src(73), subject: "Probability",
        question: "The probability of drawing a red king from a standard 52-card deck is:",
        options: ["1/13", "1/52", "1/26", "1/4"], answer: 2,
        explanation: "There are two red kings, so the probability is 2/52 = 1/26." },
      { id: "AFCAT-FM01-74", source: src(74), subject: "Probability",
        question: "Two fair dice are thrown together. The probability that the sum is 8 is:",
        options: ["5/36", "1/6", "1/9", "7/36"], answer: 0,
        explanation: "The favourable outcomes are (2,6), (3,5), (4,4), (5,3) and (6,2): 5 of 36." },
    ],
  },
  {
    id: "reasoning",
    name: "Reasoning and Military Aptitude",
    intro: "Coding, letter series and syllogisms from the verbal reasoning part of the paper.",
    questions: [
      { id: "AFCAT-FM01-82", source: src(82), subject: "Coding-Decoding",
        question: "If AIR is coded as BJS, how is FORCE coded?",
        options: ["GPSEF", "HQTEG", "GQSDF", "GPSDF"], answer: 3,
        explanation: "Each letter moves forward by one: F→G, O→P, R→S, C→D, E→F." },
      { id: "AFCAT-FM01-84", source: src(84), subject: "Coding-Decoding",
        question: "If CAT = 24 because C = 3, A = 1 and T = 20, what is DOG?",
        options: ["24", "27", "28", "26"], answer: 3,
        explanation: "D (4) + O (15) + G (7) = 26." },
      { id: "AFCAT-FM01-87", source: src(87), subject: "Letter Series",
        question: "Find the next letter: B, E, I, N, ?",
        options: ["S", "U", "T", "R"], answer: 2,
        explanation: "The gaps are +3, +4, +5, then +6: N (14) + 6 = T (20)." },
      { id: "AFCAT-FM01-92", source: src(92), subject: "Syllogism",
        question: "Statements: All pilots are officers. Some officers are engineers.\nConclusions: I. Some pilots are engineers. II. Some engineers are officers.",
        options: ["Only II follows", "Only I follows", "Both I and II follow", "Neither follows"], answer: 0,
        explanation: "II is the converse of 'some officers are engineers'. I does not follow, because the officers who are engineers need not be pilots." },
      { id: "AFCAT-FM01-93", source: src(93), subject: "Syllogism",
        question: "Statements: All aircraft are machines. No machine is alive.\nConclusions: I. No aircraft is alive. II. Some machines are aircraft.",
        options: ["Only I follows", "Only II follows", "Neither follows", "Both I and II follow"], answer: 3,
        explanation: "I follows because aircraft fall inside machines, which exclude living things. II follows by converting 'All aircraft are machines'." },
    ],
  },
];

export const AFCAT_SAMPLE_COUNT = AFCAT_SAMPLE_SECTIONS.reduce((n, s) => n + s.questions.length, 0);
