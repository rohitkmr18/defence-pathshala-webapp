// ─────────────────────────────────────────────────────────────────────────────
// Free Library — subject revision eBooks, read online only.
// Reading pages are pre-rendered images under /public/library/<slug>/.
// The source PDF is intentionally NOT shipped to the browser, and the MCQ and
// answer-key pages are served as the interactive practice instead of images.
// Add a book: run scripts/library/convert_book.py, add an entry here, add its
// quiz file, and register the quiz in src/lib/library/quizzes.ts.
// ─────────────────────────────────────────────────────────────────────────────

export type LibraryExam = "CDS" | "CAPF" | "NDA" | "AFCAT" | "UPSC";
export const LIBRARY_EXAMS: LibraryExam[] = ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"];

/** A contents entry. page 0 = the interactive MCQ practice. */
export interface LibrarySection {
  title: string;
  detail?: string;
  page: number;
}

export interface LibraryLink {
  label: string;
  href: string;
}

export interface LibraryBook {
  slug: string;
  title: string;
  /** Short label for cards and filters, e.g. "Biology". */
  subject: string;
  kicker: string;
  edition: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  exams: LibraryExam[];
  highlights: string[];
  publishedOn: string; // YYYY-MM-DD
  /** Pages in the source eBook (including those served as the quiz). */
  pageCount: number;
  /** Image pages shown in the reader, in order. */
  readerPages: number[];
  pageWidth: number;
  pageHeight: number;
  contentsPage: number;
  sections: LibrarySection[];
  mcqCount: number;
  pyqCount: number;
  practice: LibraryLink;
  archives: LibraryLink[];
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    slug: "nda-2027-starter-guide",
    title: "NDA 2027: The Complete Starter Guide",
    subject: "NDA 2027",
    kicker: "NDA & NA (I) 2027 · Notification Guide",
    edition: "NDA & NA Examination (I), 2027 · Dec 2026",
    description:
      "Everything to understand before applying for NDA & NA (I) 2027: dates, eligibility, the 394 provisional vacancies, the application steps, exam pattern, syllabus map, SSB stages, a dated preparation roadmap and a pre-submit checklist.",
    seoTitle: "NDA 2027 Complete Starter Guide: Free eBook on Eligibility, Vacancies, Exam Pattern and Roadmap",
    seoDescription:
      "Free NDA & NA (I) 2027 starter guide: 394 provisional vacancies, date-of-birth window, how to apply, written exam pattern, syllabus map, SSB process, a 129-day preparation roadmap and an application checklist. Independent guide; verify against the UPSC notification.",
    exams: ["NDA"],
    highlights: ["394 vacancies", "Apply by 22 Dec 2026", "Exam 11 Apr 2027", "Roadmap + checklist"],
    publishedOn: "2026-12-04",
    pageCount: 13,
    readerPages: range(1, 13),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "NDA 2027 at a glance", detail: "Key facts, dates and the 394-vacancy headline", page: 4 },
      { title: "Are you eligible?", detail: "Date of birth, qualification, nationality, marital status", page: 5 },
      { title: "394 vacancies", detail: "Army, Navy, Air Force and Naval Academy, men and women", page: 6 },
      { title: "How to apply", detail: "Six steps, fee table and the no-correction rule", page: 7 },
      { title: "The written examination", detail: "Two papers, 900 marks, negative marking", page: 8 },
      { title: "What to study", detail: "Maths, English and six General Knowledge areas", page: 9 },
      { title: "SSB and selection", detail: "From written exam to final merit list", page: 10 },
      { title: "Preparation roadmap", detail: "Four phases to 11 April 2027 and a daily plan", page: 11 },
      { title: "Before you click submit", detail: "Checklist, exam-day reminders, official links", page: 12 },
    ],
    mcqCount: 0,
    pyqCount: 0,
    practice: { label: "Practise NDA PYQs", href: "/pyqs/nda" },
    archives: [{ label: "NDA exam guide", href: "/exams/nda" }],
  },
  {
    slug: "computer-ict-decoded",
    title: "Computer & ICT Decoded",
    subject: "Computer & ICT",
    kicker: "Science & Technology · Rapid Revision",
    edition: "Edition 1 · Nov 2026",
    description:
      "Hardware, software, networks, cyber security and emerging tech, revised the way CDS and CAPF (AC) actually ask them: 38 previous-year questions taught from the fact each one turns on, with diagrams, traps and a high-potential watch-list.",
    seoTitle: "Computer & ICT Decoded: Free Computer Science Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Computer & ICT (Science & Technology) revision eBook for CDS, CAPF (AC), NDA and AFCAT: hardware and memory, software and languages, networks, cyber security and IT law, AI and emerging tech, with 25 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["5 sections", "37 diagrams & tables", "25 MCQs · instant score card", "40 last-minute one-liners"],
    publishedOn: "2026-11-20",
    pageCount: 41,
    readerPages: range(1, 30),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Computer & ICT", detail: "Topics, years and formats of 38 PYQs", page: 4 },
      { title: "Computer & ICT at a glance", detail: "Hardware, software, network and key numbers", page: 5 },
      { title: "Hardware, Memory & Number Systems", detail: "Generations, CPU, memory hierarchy, binary", page: 6 },
      { title: "Software, OS & Languages", detail: "System vs application, translators, UNIX, Word", page: 10 },
      { title: "Networks & Telecom", detail: "OSI vs TCP/IP, devices, ports, mobile generations", page: 14 },
      { title: "Cyber Security, Crypto & IT Law", detail: "Malware, firewall, digital signature, CERT-In", page: 18 },
      { title: "Multimedia & Emerging Tech", detail: "MP3, AI, quantum, blockchain, India's missions", page: 22 },
      { title: "High-potential watch-list", detail: "What could be asked in 2026–27", page: 27 },
      { title: "Last-minute one-liners", detail: "40 facts for the night before the exam", page: 29 },
      { title: "MCQ practice", detail: "25 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 25,
    pyqCount: 12,
    practice: {
      label: "Practise Computer & ICT PYQs",
      href: "/dashboard/practice?paper=gs&subject=Science+%26+Technology&topic=ICT+%26+Computing&origin=library",
    },
    archives: [
      { label: "CDS Computer & ICT PYQs", href: "/pyqs/cds/science-technology/ict-computing" },
      { label: "All CDS Science & Technology PYQs", href: "/pyqs/cds/science-technology" },
      { label: "CAPF (AC) Computer & ICT PYQs", href: "/pyqs/capf/science-technology/ict-computing" },
    ],
  },
  {
    slug: "ancient-medieval-history-decoded",
    title: "Ancient & Medieval History Decoded",
    subject: "History",
    kicker: "History \u00b7 Ancient, Medieval & Art-Culture",
    edition: "Edition 1 · Nov 2026",
    description:
      "The Indus cities to the Mughal court, plus Art & Culture, revised the way CDS and CAPF (AC) actually ask them: 269 previous-year questions taught from the fact each one turns on, with maps, diagrams, traps and a high-potential watch-list.",
    seoTitle: "Ancient & Medieval History Decoded: Free History Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Ancient and Medieval History revision eBook with Art and Culture for CDS, CAPF (AC), NDA and AFCAT: Indus, Vedic, Mauryan, Gupta, Sultanate, Mughal, Vijayanagara and Bhakti-Sufi topics, with 24 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["10 sections", "46 diagrams, tables & maps", "24 MCQs \u00b7 instant score card", "26 last-minute one-liners"],
    publishedOn: "2026-11-15",
    pageCount: 61,
    readerPages: range(1, 50),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", detail: "", page: 3 },
      { title: "What UPSC asks in these topics", detail: "CDS and CAPF (AC) side by side", page: 4 },
      { title: "History at a glance", detail: "Timelines and key dates on one page", page: 6 },
      { title: "Prehistory & the Indus Civilisation", detail: "Stone Age to Harappan sites", page: 7 },
      { title: "Vedic Age, Mahajanapadas & Religious Movements", detail: "Rig Vedic rivers, Magadha, Buddhism, Jainism", page: 11 },
      { title: "Mauryan & Post-Mauryan India", detail: "Ashoka's edicts, Kautilya, Satavahanas, Kushanas", page: 15 },
      { title: "Gupta, Post-Gupta & South India", detail: "Guptas, Roman trade, Pallavas, Cholas", page: 19 },
      { title: "Ancient Literature, Science & Inscriptions", detail: "Authors, works, eras, scripts", page: 23 },
      { title: "Delhi Sultanate & Regional Kingdoms", detail: "Sultans, monuments, Mongols, Palas", page: 27 },
      { title: "The Mughals, Marathas & Sikhs", detail: "Akbar's administration, Shivaji, Sikh gurus", page: 30 },
      { title: "Vijayanagara, Deccan & the Bhakti-Sufi Movements", detail: "Hampi, five Deccan sultanates, saints", page: 34 },
      { title: "Medieval Society, Economy, Literature & Science", detail: "Travellers, technology, mathematics", page: 39 },
      { title: "Indian Art, Architecture & Culture", detail: "Temples, stupas, caves, bronzes, painting", page: 43 },
      { title: "High-potential watch-list", detail: "Recent events and repeat clusters", page: 48 },
      { title: "Last-minute one-liners", detail: "26 facts for exam eve", page: 49 },
      { title: "MCQ practice", detail: "24 questions - attempt online, get a score card", page: 0 },
    ],
    mcqCount: 24,
    pyqCount: 12,
    practice: {
      label: "Practise History PYQs",
      href: "/dashboard/practice?paper=gs&subject=History&origin=library",
    },
    archives: [
      { label: "CDS History PYQs", href: "/pyqs/cds/history" },
      { label: "CAPF (AC) History PYQs", href: "/pyqs/capf/history" },
    ],
  },
  {
    slug: "modern-history-decoded",
    title: "Modern History Decoded",
    subject: "History",
    kicker: "History \u00b7 Modern India & World",
    edition: "Edition 1 · Nov 2026",
    description:
      "Plassey to Partition, plus World History, revised the way CDS and CAPF (AC) actually ask them: 159 previous-year questions taught from the fact each one turns on, with diagrams, timelines, traps and a high-potential watch-list.",
    seoTitle: "Modern History Decoded: Free Modern India History Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Modern History revision eBook for CDS, CAPF (AC), NDA and AFCAT: Company rule, the Revolt of 1857, reforms, the national movement, Partition and World History, with 22 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["9 sections", "24 diagrams, tables & maps", "22 MCQs \u00b7 instant score card", "26 last-minute one-liners"],
    publishedOn: "2026-11-15",
    pageCount: 47,
    readerPages: range(1, 36),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", detail: "", page: 3 },
      { title: "What UPSC asks in these topics", detail: "CDS and CAPF (AC) side by side", page: 4 },
      { title: "Modern History at a glance", detail: "Timelines and key dates on one page", page: 6 },
      { title: "European Expansion & Company Rule", detail: "Plassey, Buxar, Maratha wars", page: 7 },
      { title: "Colonial Economy, Revolt of 1857 & Peasant-Tribal Uprisings", detail: "Land revenue, trade, famines, 1857", page: 9 },
      { title: "British Administration & Constitutional Development", detail: "Acts, councils, commissions to 1935", page: 13 },
      { title: "Socio-Religious Reform Movements", detail: "Reformers, societies, women's reform", page: 17 },
      { title: "Press, Literature & the Public Sphere", detail: "Newspapers, books and press laws", page: 21 },
      { title: "Indian National Movement 1885-1920 & Revolutionaries", detail: "Moderates to Swadeshi, Home Rule, INA", page: 23 },
      { title: "Gandhian Era 1915-1947", detail: "Champaran to Quit India", page: 28 },
      { title: "Independence, Partition & Post-Independence", detail: "Partition, princely states, early India", page: 30 },
      { title: "World History", detail: "Industrial Revolution to the Cold War", page: 32 },
      { title: "High-potential watch-list", detail: "Recent events and repeat clusters", page: 34 },
      { title: "Last-minute one-liners", detail: "26 facts for exam eve", page: 35 },
      { title: "MCQ practice", detail: "22 questions - attempt online, get a score card", page: 0 },
    ],
    mcqCount: 22,
    pyqCount: 11,
    practice: {
      label: "Practise History PYQs",
      href: "/dashboard/practice?paper=gs&subject=History&origin=library",
    },
    archives: [
      { label: "CDS History PYQs", href: "/pyqs/cds/history" },
      { label: "CAPF (AC) History PYQs", href: "/pyqs/capf/history" },
    ],
  },
  {
    slug: "physics-decoded",
    title: "Physics Decoded",
    subject: "Physics",
    kicker: "General Science · Rapid Revision",
    edition: "Edition 1 · Nov 2026",
    description:
      "Motion to modern physics, revised the way CDS and CAPF (AC) actually ask them: 201 previous-year questions taught from the fact each one turns on, with diagrams, traps and a high-potential watch-list.",
    seoTitle: "Physics Decoded: Free Physics Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Physics (General Science) revision eBook for CDS, CAPF (AC), NDA and AFCAT: motion, gravitation, heat, waves, optics, electricity, magnetism and modern physics, with 30 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["11 sections", "42 diagrams & tables", "30 MCQs · instant score card", "86 last-minute one-liners"],
    publishedOn: "2026-11-13",
    pageCount: 62,
    readerPages: range(1, 52),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Physics", detail: "Weightage by topic and year, format", page: 4 },
      { title: "Physics at a glance", detail: "Eleven sections on one page", page: 5 },
      { title: "Units & Measurement", detail: "SI units, instruments", page: 6 },
      { title: "Motion & Laws of Motion", detail: "Graphs, circular motion, Newton's laws, SHM", page: 8 },
      { title: "Gravitation, Work, Energy & Power", detail: "Inverse-square law, energy, power", page: 13 },
      { title: "Properties of Matter", detail: "Fluids, buoyancy, elasticity", page: 17 },
      { title: "Heat & Thermodynamics", detail: "Heat transfer, Carnot, gases", page: 20 },
      { title: "Waves, Sound & the EM Spectrum", detail: "Wave equation, ultrasound, X-rays", page: 24 },
      { title: "Light & Optics", detail: "Mirrors, lenses, eye, rainbow", page: 29 },
      { title: "Electricity", detail: "Ohm's law, resistors, power, wiring", page: 35 },
      { title: "Magnetism & Electromagnetism", detail: "Field lines, hand rules, induction", page: 40 },
      { title: "Atomic, Nuclear & Semiconductor Physics", detail: "Nucleus, fission/fusion, transistors", page: 44 },
      { title: "Energy Sources & Power Technology", detail: "Renewable sources, power plants", page: 47 },
      { title: "High-potential watch-list", detail: "Untested topics, recent developments", page: 49 },
      { title: "Last-minute one-liners", detail: "86 facts for exam eve", page: 51 },
      { title: "MCQ practice", detail: "30 questions - attempt online, get a score card", page: 0 },
    ],
    mcqCount: 30,
    pyqCount: 13,
    practice: {
      label: "Practise Physics PYQs",
      href: "/dashboard/practice?paper=gs&subject=Science+%26+Technology&topic=Physics&origin=library",
    },
    archives: [
      { label: "CDS Physics PYQs", href: "/pyqs/cds/science-technology/physics" },
      { label: "All CDS Science & Technology PYQs", href: "/pyqs/cds/science-technology" },
      { label: "CAPF (AC) Physics PYQs", href: "/pyqs/capf/science-technology/physics" },
    ],
  },
  {
    slug: "chemistry-decoded",
    title: "Chemistry Decoded",
    subject: "Chemistry",
    kicker: "General Science · Rapid Revision",
    edition: "Edition 1 · Nov 2026",
    description:
      "Matter to metallurgy, acids to everyday chemicals — revised the way CDS and CAPF (AC) actually ask them, with diagrams, traps and real previous-year questions.",
    seoTitle: "Chemistry Decoded: Free Chemistry Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Chemistry (General Science) revision eBook for CDS, CAPF (AC), NDA and AFCAT: atoms, periodic table, reactions, acids and salts, metals, carbon and industrial chemistry, with 30 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["9 sections", "61 diagrams & tables", "30 MCQs · instant score card", "82 last-minute one-liners"],
    publishedOn: "2026-11-13",
    pageCount: 56,
    readerPages: range(1, 45),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Chemistry", detail: "Weightage by section, format shift", page: 4 },
      { title: "Chemistry at a glance", detail: "Nine sections and ten numbers on one page", page: 5 },
      { title: "Matter & its Nature", detail: "Classification, states, separation, colloids", page: 6 },
      { title: "Atomic Structure", detail: "Models, particles, iso-family, configuration", page: 10 },
      { title: "The Periodic Table", detail: "Blocks, trends, history, group families", page: 13 },
      { title: "Bonding, Mole & Solutions", detail: "Ionic/covalent, Lewis acids, mole, concentration", page: 16 },
      { title: "Chemical Reactions", detail: "Types, energetics, redox, lime cycle", page: 18 },
      { title: "Acids, Bases & Salts", detail: "pH, natural acids, famous salts, hard water", page: 22 },
      { title: "Metals, Non-metals & Metallurgy", detail: "Reactivity series, oxides, extraction, alloys", page: 27 },
      { title: "Carbon & Organic Chemistry", detail: "Allotropes, hydrocarbons, soaps, polymers", page: 32 },
      { title: "Chemistry in Industry & Everyday Life", detail: "Fuels, cement, glass, paints, fertilisers, gases", page: 36 },
      { title: "High-potential watch-list", detail: "What could be asked in 2026–27", page: 41 },
      { title: "Last-minute one-liners", detail: "82 facts for the night before the exam", page: 43 },
      { title: "MCQ practice", detail: "30 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 30,
    pyqCount: 14,
    practice: {
      label: "Practise Chemistry PYQs",
      href: "/dashboard/practice?paper=gs&subject=Science+%26+Technology&topic=Chemistry&origin=library",
    },
    archives: [
      { label: "CDS Chemistry PYQs", href: "/pyqs/cds/science-technology/chemistry" },
      { label: "All CDS Science & Technology PYQs", href: "/pyqs/cds/science-technology" },
      { label: "CAPF (AC) Chemistry PYQs", href: "/pyqs/capf/science-technology/chemistry" },
    ],
  },
  {
    slug: "economy-decoded",
    title: "Economy Decoded",
    subject: "Economy",
    kicker: "Indian Economy · Revision eBook",
    edition: "Edition 1 · Nov 2026",
    description:
      "Growth, money, banking, the Budget, trade, industry, agriculture and schemes — revised the way CDS and CAPF (AC) actually ask them, with diagrams, traps and real previous-year questions.",
    seoTitle: "Economy Decoded: Free Indian Economy Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Indian Economy revision eBook for CDS, CAPF (AC), NDA and AFCAT: national income, inflation, RBI, banking, Budget, external sector, industry and schemes, with 35 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["10 sections", "67 diagrams & tables", "35 MCQs · instant score card", "55 last-minute one-liners"],
    publishedOn: "2026-11-13", // update on the day it is actually published
    pageCount: 83,
    readerPages: range(1, 68),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Economy", detail: "280 PYQs, 2020–2026", page: 4 },
      { title: "Micro Basics & Markets", page: 5 },
      { title: "National Income, Growth & Cycles", page: 12 },
      { title: "Money, Inflation & Monetary Policy", page: 20 },
      { title: "Banking & Financial System", page: 26 },
      { title: "Public Finance & Budget", page: 32 },
      { title: "External Sector", page: 40 },
      { title: "Industry, Infrastructure & Services", page: 45 },
      { title: "Agriculture, Food & Rural", page: 51 },
      { title: "Development, Poverty & Labour", page: 55 },
      { title: "Schemes & Current Economy", page: 60 },
      { title: "High-potential watch-list", detail: "What could be asked in 2026–27", page: 65 },
      { title: "Last-minute one-liners", detail: "55 facts for the night before the exam", page: 67 },
      { title: "MCQ practice", detail: "35 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 35,
    pyqCount: 12,
    practice: {
      label: "Practise Economy PYQs",
      href: "/dashboard/practice?paper=gs&subject=Economy&origin=library",
    },
    archives: [
      { label: "CDS Economy PYQs", href: "/pyqs/cds/economy" },
      { label: "CAPF (AC) Economy PYQs", href: "/pyqs/capf/economy" },
    ],
  },
  {
    slug: "polity-decoded",
    title: "Polity Decoded",
    subject: "Polity",
    kicker: "Indian Polity · Revision eBook",
    edition: "Edition 1 · Nov 2026",
    description:
      "The Constitution, Parliament, courts, federalism and the bodies that run India — revised the way CDS and CAPF (AC) actually ask them, with diagrams, traps and real previous-year questions.",
    seoTitle: "Polity Decoded: Free Indian Polity Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Indian Polity revision eBook for CDS, CAPF (AC), NDA and AFCAT: Constitution, Parliament, judiciary, federalism, bodies and amendments, with 30 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["11 sections", "53 diagrams & tables", "30 MCQs · instant score card", "100 last-minute one-liners"],
    publishedOn: "2026-11-12",
    pageCount: 64,
    readerPages: range(1, 51),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Polity", detail: "How questions are framed", page: 4 },
      { title: "The Constitution at a glance", detail: "25 Parts, 12 Schedules on one page", page: 5 },
      { title: "Making of the Constitution", detail: "Acts 1773–1947, Constituent Assembly, sources, Schedules", page: 6 },
      { title: "Preamble, Union & Citizenship", detail: "Preamble words, Articles 1–4, Articles 5–11, CAA", page: 11 },
      { title: "Rights, Directives & Duties", detail: "Articles 12–35, writs, DPSP, 11 Fundamental Duties", page: 14 },
      { title: "Union Executive", detail: "President, Vice-President, PM, Council of Ministers, AG", page: 19 },
      { title: "Parliament", detail: "Houses, presiding officers, motions, bills, budget, committees", page: 23 },
      { title: "Judiciary", detail: "Supreme Court, High Courts, PIL, landmark cases", page: 28 },
      { title: "Federalism & Emergency", detail: "Seventh Schedule, Articles 352/356/360, Article 371", page: 32 },
      { title: "States & Local Government", detail: "Governor, state legislature, 73rd & 74th Amendments", page: 36 },
      { title: "Bodies & Elections", detail: "ECI, CAG, UPSC, FC, NHRC, CIC, NITI, anti-defection", page: 39 },
      { title: "Amendments & Basic Structure", detail: "Article 368, key amendments, Kesavananda line", page: 43 },
      { title: "Political Theory & Governance", detail: "Concepts, thinkers, public administration, symbols", page: 46 },
      { title: "High-potential watch-list", detail: "What could be asked in 2026–27", page: 49 },
      { title: "Last-minute one-liners", detail: "100 facts for the night before the exam", page: 50 },
      { title: "MCQ practice", detail: "30 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 30,
    pyqCount: 13,
    practice: {
      label: "Practise Polity PYQs",
      href: "/dashboard/practice?paper=gs&subject=Polity&origin=library",
    },
    archives: [
      { label: "CDS Polity PYQs", href: "/pyqs/cds/polity" },
      { label: "CAPF (AC) Polity PYQs", href: "/pyqs/capf/polity" },
    ],
  },
  {
    slug: "biology-decoded",
    title: "Biology Decoded",
    subject: "Biology",
    kicker: "General Science · Rapid Revision",
    edition: "Edition 1 · Nov 2026",
    description:
      "Every concept UPSC asks from Biology — cell to biotechnology — in exam language, with diagrams, traps and real previous-year questions.",
    seoTitle: "Biology Decoded: Free Biology Revision eBook for CDS, CAPF, NDA, AFCAT",
    seoDescription:
      "Free Biology (General Science) revision eBook for CDS, CAPF (AC), NDA and AFCAT: cell, physiology, genetics, health and biotechnology, with 20 practice MCQs you can attempt online.",
    exams: ["CDS", "CAPF", "NDA", "AFCAT", "UPSC"],
    highlights: ["9 sections", "13 diagrams", "20 MCQs · instant score card", "60 last-minute one-liners"],
    publishedOn: "2026-11-12",
    pageCount: 46,
    readerPages: range(1, 38),
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Biology", detail: "How questions are framed", page: 4 },
      { title: "The Cell", detail: "Organelles, membranes, transport, division", page: 5 },
      { title: "Biomolecules, Enzymes & Energy", detail: "Sugars, proteins, lipids, enzymes, ATP, respiration", page: 9 },
      { title: "Plant & Animal Tissues", detail: "Meristems, xylem/phloem, four animal tissues", page: 12 },
      { title: "Diversity of Living Organisms", detail: "Five kingdoms, plant groups, animal phyla, vertebrates", page: 14 },
      { title: "Plant Physiology", detail: "Photosynthesis, nutrients, transport, hormones, reproduction", page: 18 },
      { title: "Human Physiology", detail: "Digestion, breathing, heart & blood, kidney, nerves, hormones", page: 22 },
      { title: "Genetics & Evolution", detail: "Mendel, sex determination, DNA, evolution evidence", page: 31 },
      { title: "Health, Disease & Immunity", detail: "Pathogens, vectors, deficiencies, vaccines, AIDS, cancer", page: 33 },
      { title: "Biotechnology & Microbes", detail: "Genetic engineering, vaccines, microbes in daily life", page: 36 },
      { title: "Last-minute one-liners", detail: "60 facts for the night before the exam", page: 38 },
      { title: "MCQ practice", detail: "20 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 20,
    pyqCount: 11,
    practice: {
      label: "Practise Biology PYQs",
      href: "/dashboard/practice?paper=gs&subject=Science+%26+Technology&topic=Biology%2FLife+Sciences&origin=library",
    },
    archives: [
      { label: "CDS Biology PYQs", href: "/pyqs/cds/science-technology/biology-life-sciences" },
      { label: "All CDS Science & Technology PYQs", href: "/pyqs/cds/science-technology" },
      { label: "CAPF (AC) Biology PYQs", href: "/pyqs/capf/science-technology/biology-life-sciences" },
    ],
  },
  {
    slug: "vocab-decoded",
    title: "Vocab Decoded",
    subject: "English",
    kicker: "CDS English · Vocabulary Master eBook",
    edition: "Edition 1 · Nov 2026",
    description:
      "Every synonym, antonym, idiom, confusable pair and match-list word CDS has asked since 2020 — decoded the way UPSC tests them, with traps, word families and a high-potential word bank.",
    seoTitle: "Vocab Decoded: Free CDS English Vocabulary eBook (Synonyms, Antonyms, Idioms)",
    seoDescription:
      "Free CDS English vocabulary eBook: all 485 vocabulary PYQs 2020–2026 mapped, confusable pairs, idioms, word roots, a 214-word high-potential bank and 28 practice MCQs you can attempt online.",
    exams: ["CDS", "NDA", "AFCAT", "CAPF"],
    highlights: ["8 sections", "85 diagrams & tables", "28 MCQs · instant score card", "80 last-minute one-liners"],
    publishedOn: "2026-11-12",
    pageCount: 70,
    readerPages: [...range(1, 60), 69],
    pageWidth: 1215,
    pageHeight: 1720,
    contentsPage: 3,
    sections: [
      { title: "Contents", page: 3 },
      { title: "What UPSC asks in Vocabulary", detail: "The format flip, PYQs per paper", page: 4 },
      { title: "Vocabulary at a glance", detail: "Six formats, one elimination routine", page: 5 },
      { title: "Synonyms in a sentence", detail: "Every in-sentence synonym, A–Z", page: 6 },
      { title: "Antonyms in a sentence", detail: "Every antonym + the synonyms planted as traps", page: 15 },
      { title: "Definitions & statements", detail: "One-word definitions and two-statement meanings", page: 23 },
      { title: "Match the meaning", detail: "Loan words, legal Latin, look-alike families", page: 26 },
      { title: "Confusable pairs", detail: "Pairs asked + 24 likely next", page: 35 },
      { title: "Idioms & phrases", detail: "By theme, phrasal verbs and proverbs", page: 41 },
      { title: "Spelling & word roots", detail: "20 spelling PYQs, 12 roots", page: 48 },
      { title: "High-potential word bank", detail: "214 untested exam-grade words", page: 51 },
      { title: "High-potential watch-list", detail: "Six patterns to prepare for 2027", page: 58 },
      { title: "Last-minute one-liners", detail: "80 facts for the night before", page: 59 },
      { title: "Coverage audit", detail: "Proof: 483 of 485 PYQs answerable from the book", page: 69 },
      { title: "MCQ practice", detail: "28 questions — attempt online, get a score card", page: 0 },
    ],
    mcqCount: 28,
    pyqCount: 0,
    practice: {
      label: "Practise CDS English PYQs",
      href: "/dashboard/practice?paper=english&subject=Vocabulary&origin=library",
    },
    archives: [],
  },
];

export function getLibraryBook(slug: string): LibraryBook | null {
  return LIBRARY_BOOKS.find((b) => b.slug === slug) ?? null;
}

export function libraryPageBase(slug: string): string {
  return `/library/${slug}`;
}

/** 1200×630 JPEG link-preview card (WhatsApp, Facebook, Slack). Kept outside the book folder. */
export function libraryOgSrc(slug: string): string {
  return `/library/og/${slug}.jpg`;
}

export function libraryPageSrc(slug: string, page: number): string {
  return `${libraryPageBase(slug)}/page-${String(page).padStart(2, "0")}.webp`;
}

/** Books tagged with an exam, newest first. */
export function booksForExam(exam: LibraryExam | null): LibraryBook[] {
  return LIBRARY_BOOKS.filter((b) => !exam || b.exams.includes(exam)).sort((a, b) =>
    a.publishedOn === b.publishedOn ? 0 : a.publishedOn < b.publishedOn ? 1 : -1,
  );
}

export const LIBRARY_QUIZ_ANCHOR = "practice";
