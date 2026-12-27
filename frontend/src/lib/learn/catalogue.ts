/**
 * Public course catalogue for DP Learn. Marketing copy and syllabus only:
 * no media paths, question text or answer keys live here. Counts match the
 * reviewed staging curriculum (dp_learn schema) as loaded on 18 Dec 2026 (Chemistry on 20 Dec).
 */
import { learnPagesOn } from "./mode";
export type CourseSku = "physics" | "biology" | "chemistry";

/** True for a sku that has a course in the catalogue. */
export const isCourseSku = (sku: unknown): sku is CourseSku => sku === "physics" || sku === "biology" || sku === "chemistry";

/** Price of one subject course in paise. Must match dp_learn.product on the database. */
export const COURSE_PRICE_PAISE = 19900;

/** All three Science courses in one purchase. Price and contents must match combo-499.sql. */
export const COMBO = {
  sku: "science-combo",
  title: "Science combo",
  courses: ["physics", "chemistry", "biology"],
  pricePaise: 49900,
  accessDays: 180,
} as const satisfies { sku: string; title: string; courses: readonly CourseSku[]; pricePaise: number; accessDays: number };
/** What the same courses cost one by one: a price every learner can really pay today. */
export const COMBO_SEPARATE_PAISE = COMBO.courses.length * COURSE_PRICE_PAISE;

/** Anything the course checkout can sell. */
export type StoreSku = CourseSku | typeof COMBO.sku;
export const isStoreSku = (sku: unknown): sku is StoreSku => sku === COMBO.sku || isCourseSku(sku);
export const storePrice = (sku: StoreSku) => (sku === COMBO.sku ? COMBO.pricePaise : COURSE_PRICE_PAISE);
/** True when an amount is one the checkout charges. The database then checks it against the exact order. */
export const isStoreAmount = (paise: number) => paise === COURSE_PRICE_PAISE || paise === COMBO.pricePaise;

export interface CourseOffer { mrpPaise: number; endsOn: string; percentOff: number }

/**
 * Optional launch offer: a struck-out original price beside the real price, with its end date.
 * Off unless both NEXT_PUBLIC_LEARN_OFFER_MRP_PAISE (for example 39900) and NEXT_PUBLIC_LEARN_OFFER_ENDS
 * (YYYY-MM-DD, last day of the offer in India) are set. Use it only when the original price is the
 * genuine price after the offer ends: a made-up MRP is a false-urgency dark pattern under India's
 * 2023 guidelines. The amount charged is always COURSE_PRICE_PAISE.
 */
export function courseOffer(
  pricePaise: number = COURSE_PRICE_PAISE,
  now: Date = new Date(),
  env: { mrp?: string; ends?: string } = readOfferEnv(),
): CourseOffer | null {
  const mrpPaise = Number(env.mrp);
  const endsOn = env.ends ?? "";
  if (!Number.isSafeInteger(mrpPaise) || mrpPaise <= pricePaise || !/^\d{4}-\d{2}-\d{2}$/.test(endsOn)) return null;
  const end = Date.parse(`${endsOn}T23:59:59+05:30`);
  if (!Number.isFinite(end) || now.getTime() > end) return null;
  return { mrpPaise, endsOn, percentOff: Math.round((1 - pricePaise / mrpPaise) * 100) };
}

function readOfferEnv(): { mrp?: string; ends?: string } {
  try {
    return { mrp: process.env.NEXT_PUBLIC_LEARN_OFFER_MRP_PAISE, ends: process.env.NEXT_PUBLIC_LEARN_OFFER_ENDS };
  } catch {
    return {};
  }
}

/** "31 Dec" for an offer's last day. */
export const offerEndLabel = (endsOn: string) =>
  new Date(`${endsOn}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export type CatalogueModule = {
  title: string;
  blurb: string;
  lessons: string[];
  /** Whole minutes of video in the module, rounded up. 0 for revision-only modules. */
  minutes: number;
  questions: number;
};

export type CatalogueCourse = {
  sku: CourseSku;
  title: string;
  tagline: string;
  intro: string;
  exams: string[];
  pricePaise: number;
  accessDays: number;
  /** Set when the course has a graded test only in its last module, listed there by name. */
  oneTest?: true;
  accent: "blue" | "emerald" | "amber";
  stats: { videos: number; minutes: number; readings: number; mcqs: string; modules: number };
  outcomes: string[];
  modules: CatalogueModule[];
  /** Learner course ids (dp_learn.course) this purchase unlocks. */
  courseIds: string[];
  /**
   * Pages of the designed product catalogue PDF, shown as they are.
   * Files: /learn/catalogue/{sku}.pdf and /learn/catalogue/{sku}/page-{n}.webp. 0 hides the section.
   */
  cataloguePages: number;
};

export const COURSES: CatalogueCourse[] = [
  {
    sku: "physics",
    cataloguePages: 4,
    title: "Physics",
    tagline: "Concept lessons, revision and exam-style practice",
    intro:
      "Read motion graphs, trace light through lenses and solve circuits the way defence exams ask them. Short video lessons, concise revision sheets and graded practice after every lesson.",
    exams: ["NDA", "CDS", "CAPF", "AFCAT"],
    pricePaise: COURSE_PRICE_PAISE,
    accessDays: 180,
    accent: "blue",
    stats: { videos: 31, minutes: 54, readings: 32, mcqs: "495+", modules: 8 },
    outcomes: [
      "Solve motion, force and energy questions with one clear method each",
      "Trace rays through mirrors and lenses and predict the image",
      "Work out current, resistance and power in any exam circuit",
      "Recall units, half-life, photons and semiconductors without cramming",
    ],
    modules: [
      { title: "Mechanics I", blurb: "Motion, forces, work and energy", lessons: ["Position, Distance and Displacement", "Motion Graphs", "Uniform Acceleration, Free Fall and Braking", "Newton’s Laws, Friction, Momentum and Impulse", "Work, Energy and Power"], minutes: 13, questions: 63 },
      { title: "Mechanics II", blurb: "Circular motion, gravity and oscillations", lessons: ["Circular Motion", "Gravitation, Mass and Weight", "Orbits, Apparent Weight and Escape Speed", "Oscillations, Pendulums and Springs"], minutes: 7, questions: 48 },
      { title: "Optics", blurb: "Mirrors, refraction, lenses and the eye", lessons: ["Reflection and Plane Mirrors", "Refraction and Total Internal Reflection", "Curved Mirrors and Lenses", "Eye, Instruments and Dispersion"], minutes: 7, questions: 52 },
      { title: "Electricity & Magnetism", blurb: "Circuits, magnetic fields and induction", lessons: ["Charge, Current and Voltage", "Resistance and Ohm’s Law", "Circuits, Meters and Power", "Magnetic Fields and Forces", "Electromagnetic Induction"], minutes: 9, questions: 69 },
      { title: "Waves & Sound", blurb: "Wave basics, sound and the EM spectrum", lessons: ["Wave Anatomy and Speed", "Sound, Pitch and Echoes", "Electromagnetic Spectrum", "Resonance, Standing Waves and Doppler"], minutes: 7, questions: 48 },
      { title: "Heat & Matter", blurb: "Heat, thermodynamics, fluids and elasticity", lessons: ["Temperature, Heat and Phase Changes", "Specific Heat, Latent Heat and Heat Transfer", "Gases and Thermodynamics", "Pressure, Buoyancy and Fluid Flow", "Stress, Strain and Elasticity"], minutes: 8, questions: 69 },
      { title: "Measurement & Modern Physics", blurb: "Units, atoms, photons and semiconductors", lessons: ["Units, Dimensions and Measurement Error", "Atoms, Nuclei and Half-Life", "Photons and the Photoelectric Effect", "Semiconductors and Everyday Devices"], minutes: 6, questions: 48 },
      { title: "Course revision and final", blurb: "Revision ebook and a course final of up to 100 questions", lessons: ["Physics revision ebook", "Course final"], minutes: 0, questions: 100 },
    ],
    courseIds: ["physics-review-common", "physics-review-nda"],
  },
  {
    sku: "biology",
    cataloguePages: 4,
    title: "Biology",
    tagline: "Concept lessons, revision and exam-style practice",
    intro:
      "Follow blood through the heart, work through inheritance problems and trace energy through food webs. Every lesson ends with a revision sheet and a short graded check.",
    exams: ["NDA", "CDS", "CAPF", "AFCAT"],
    pricePaise: COURSE_PRICE_PAISE,
    accessDays: 180,
    accent: "emerald",
    stats: { videos: 29, minutes: 51, readings: 30, mcqs: "449", modules: 8 },
    outcomes: [
      "Explain cells, tissues, enzymes and cell division in exam language",
      "Follow digestion, circulation, breathing and excretion step by step",
      "Solve inheritance and evolution questions with confidence",
      "Answer nutrition, immunity, plant and ecology questions quickly",
    ],
    modules: [
      { title: "Cells, tissues and chemistry", blurb: "Cell types, organelles, biomolecules and division", lessons: ["Living Criteria & Cell Types", "Organelles & Membranes", "Plant & Animal Tissues", "Biomolecules & Enzymes", "Cell Division"], minutes: 13, questions: 66 },
      { title: "Human physiology", blurb: "Digestion, circulation, breathing, excretion and movement", lessons: ["Digestion and Absorption", "Blood Flow and Double Circulation", "Breathing and Respiration", "Excretion and Kidney Function", "Movement and Support"], minutes: 13, questions: 70 },
      { title: "Coordination and homeostasis", blurb: "Nerves, hormones and the senses", lessons: ["Neural Signalling and Reflex", "Endocrine Signalling and Feedback", "Senses and Homeostasis"], minutes: 7, questions: 48 },
      { title: "Nutrition, health and immunity", blurb: "Diet, disease prevention and vaccines", lessons: ["Balanced Diet and Deficiencies", "Health and Prevention", "Immunity and Vaccination"], minutes: 5, questions: 48 },
      { title: "Plant biology", blurb: "Plant tissues, transport, photosynthesis and growth", lessons: ["Plant Organs and Tissues", "Xylem, Phloem & Transpiration", "Photosynthesis and Respiration", "Plant Growth and Responses"], minutes: 6, questions: 63 },
      { title: "Reproduction, inheritance and evolution", blurb: "Development, genetics and natural selection", lessons: ["Reproduction and Development", "Inheritance", "Variation & Natural Selection"], minutes: 4, questions: 44 },
      { title: "Diversity and ecology", blurb: "Classification, food webs, cycles and conservation", lessons: ["Classification & Diversity", "Food Webs & Energy", "Cycles & Adaptations", "Biodiversity & Conservation"], minutes: 5, questions: 44 },
      { title: "Applications, evidence and ethics", blurb: "Biotechnology, evidence and the course revision sheet", lessons: ["Applications & Limits", "Evidence, Ethics & Regulation", "Biology revision sheet"], minutes: 3, questions: 66 },
    ],
    courseIds: ["biology-review"],
  },
  {
    sku: "chemistry",
    oneTest: true,
    cataloguePages: 4,
    title: "Chemistry",
    tagline: "Concept lessons, revision and exam-style practice",
    intro:
      "See why reactions happen, balance equations with confidence and pick the right principle to rule out wrong options. Short video lessons, revision sheets and graded practice after every lesson.",
    exams: ["NDA", "CDS", "CAPF", "AFCAT"],
    pricePaise: COURSE_PRICE_PAISE,
    accessDays: 180,
    accent: "amber",
    stats: { videos: 28, minutes: 87, readings: 28, mcqs: "224", modules: 7 },
    outcomes: [
      "Separate mixtures and tell physical from chemical change at a glance",
      "Work out valency, formulae, moles and redox without guesswork",
      "Answer acids, bases, salts and pH questions with one clear method",
      "Recall metals, carbon compounds, fuels and fertilisers for the exam",
    ],
    modules: [
      { title: "Matter & mixtures", blurb: "States of matter, changes, mixtures and separation", lessons: ["States & Particles", "Physical & Chemical Changes", "Matter & Mixtures", "Separating Mixtures"], minutes: 10, questions: 20 },
      { title: "Atoms, periodicity & bonding", blurb: "Atomic models, isotopes, configuration and bonds", lessons: ["Atomic Models", "Isotopes, Isobars & Atomic Masses", "Electron Configuration & Periodicity", "Valency, Formulae & Bonds"], minutes: 16, questions: 24 },
      { title: "Reactions, calculations & redox", blurb: "Equations, moles, oxidation numbers and energy", lessons: ["Balanced Equations & Reaction Types", "Moles & Solution Concentration", "Redox & Oxidation Numbers", "Heat, Light & Catalysts"], minutes: 13, questions: 24 },
      { title: "Acids, bases, pH & salts", blurb: "Indicators, pH, neutralisation and hard water", lessons: ["Acids, Bases & Indicators", "pH & Excess Reactant", "Neutralisation, Oxides & Salts", "Common Salts & Hard Water"], minutes: 14, questions: 24 },
      { title: "Metals & electrolysis", blurb: "Reactivity, corrosion, alloys, metallurgy and electrolysis", lessons: ["Reactivity, Displacement & Storage", "Corrosion & Alloys", "Metallurgy", "Electrolysis"], minutes: 13, questions: 24 },
      { title: "Carbon & everyday organic chemistry", blurb: "Carbon forms, hydrocarbons, functional groups and soaps", lessons: ["Carbon Forms", "Hydrocarbons & Isomers", "Alcohols, Acids & Esters", "Soaps, Detergents & Micelles"], minutes: 13, questions: 24 },
      { title: "Materials, fuels & applied chemistry", blurb: "Cement, polymers, fuels, fertilisers, a module test and the course final", lessons: ["Cement, Glass & Minerals", "Paint, Paper & Polymers", "Fuels, Fractions, Octane & Cetane", "Fertilisers & Industrial Gases", "Module assessment", "Course final"], minutes: 12, questions: 84 },
    ],
    courseIds: ["chemistry-review"],
  },
];

export const courseBySku = (sku: string) => COURSES.find((c) => c.sku === sku);
export const courseForId = (id: string) => COURSES.find((c) => c.courseIds.includes(id));

/**
 * One course per subject for every exam. A purchase can unlock more than one stored path
 * (Physics has two); learners see a single "Physics" entry: the path they have progressed
 * most in, else the subject's main path, always under the catalogue title.
 */
export function onePerSubject<T extends { id: string; title: string; done: number }>(list: T[]): T[] {
  const best = new Map<string, T>();
  for (const item of list) {
    const c = courseForId(item.id);
    if (!c) continue;
    const prev = best.get(c.sku);
    const rank = (x: T) => x.done * 10 + (x.id === c.courseIds[0] ? 1 : 0);
    if (!prev || rank(item) > rank(prev)) best.set(c.sku, item);
  }
  return COURSES.flatMap((c) => {
    const item = best.get(c.sku);
    return item ? [{ ...item, title: c.title }] : [];
  });
}
/** Opens a course the learner owns straight in the player: at a named lesson, or where they left off. */
export const courseEntry = (sku: CourseSku, lesson?: string) =>
  `/learn/courses?resume=${sku}${lesson ? `&lesson=${encodeURIComponent(lesson)}` : ""}`;

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const hasEbook = (c: CatalogueCourse) => c.modules.some((m) => m.lessons.some((l) => /ebook/i.test(l)));
/** Revision sheets alone. The ebook is one of the readings, and only some courses have one. */
export const sheetCount = (c: CatalogueCourse) => c.stats.readings - (hasEbook(c) ? 1 : 0);
/** "31 revision sheets and an ebook". */
export const sheetsLine = (c: CatalogueCourse) => `${sheetCount(c)} revision sheets${hasEbook(c) ? " and an ebook" : ""}`;
/** The name findLesson knows a module's graded test by. */
export const moduleTest = (n: number) => `Module ${n} test`;
/** Where a syllabus lesson starts in the stored course. Titles differ a little ("Half-Life", "Half Life"). -1 if it is not there. */
export function findLesson(items: { lesson: string; module?: string; kind?: string }[], lesson: string): number {
  const test = /^module (\d+) test$/i.exec(lesson)?.[1];
  if (test) return items.findIndex((x) => x.kind === "assessment" && x.module?.startsWith(`${test}.`));
  const want = plain(lesson);
  const exact = items.findIndex((x) => plain(x.lesson) === want);
  return exact >= 0 || !want ? exact : items.findIndex((x) => plain(x.lesson).endsWith(want));
}
export const rupees = (paise: number) => "₹" + Math.round(paise / 100).toLocaleString("en-IN");
/** Learn pages show in staging previews, or on the live site once NEXT_PUBLIC_LEARN_LIVE=1. */
export const learnPilotOn = () => learnPagesOn();

/** Subjects shown in the Learn subject rail. Live ones link to their course page. */
export const SUBJECTS: { id: string; title: string; live: boolean }[] = [
  { id: "physics", title: "Physics", live: true },
  { id: "biology", title: "Biology", live: true },
  { id: "chemistry", title: "Chemistry", live: true },
  { id: "geography", title: "Geography", live: false },
  { id: "history", title: "History", live: false },
  { id: "polity", title: "Polity", live: false },
  { id: "economy", title: "Economy", live: false },
  { id: "maths", title: "Maths", live: false },
  { id: "english", title: "English", live: false },
];

/** The next subject in line, read from the list above so "coming next" can never name a course that is already out. */
export const nextSubject = () => SUBJECTS.find((s) => !s.live) ?? null;
