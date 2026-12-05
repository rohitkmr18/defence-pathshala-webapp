/**
 * Public sample questions for the CDS sample-questions page.
 * These are real UPSC previous-year questions taken from the DP PYQ bank (official key matches the DP key,
 * no key discrepancy). They are NOT questions from any DP mock, so no mock answer key is exposed.
 * English samples come from 2020-2022 because official UPSC keys for later English papers are not yet in the bank.
 */
export type SampleQuestion = {
  id: string;            // PYQ bank id
  paper: "CDS I" | "CDS II";
  year: number;
  qNum: number;
  subject: string;
  question: string;      // "__word__" marks underlined text
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3; // index of the correct option
  explanation: string;
};

export const GK_SAMPLES: SampleQuestion[] = [
  { id: "CDS_II_2025_GK_027", paper: "CDS II", year: 2025, qNum: 27, subject: "Science and Technology (Physics)",
    question: "An X-ray can be deflected:",
    options: ["by a magnetic field.", "by an electric field.", "by both electric and magnetic field.", "neither by electric field nor by magnetic field."], answer: 3,
    explanation: "X-rays are neutral, uncharged electromagnetic radiation, so they feel no force from electric or magnetic fields and are not deflected by either." },
  { id: "CDS_II_2025_GK_036", paper: "CDS II", year: 2025, qNum: 36, subject: "Science and Technology (Chemistry)",
    question: "Which one of the following is not a nitrogen fertilizer?",
    options: ["(NH₄)₂SO₄", "NH₄NO₃", "N₂", "(NH₂)₂CO"], answer: 2,
    explanation: "Nitrogen gas (N₂) cannot be used directly by plants as a soil fertilizer. Ammonium sulfate, ammonium nitrate and urea all supply plant-usable nitrogen." },
  { id: "CDS_I_2025_GK_095", paper: "CDS I", year: 2025, qNum: 95, subject: "History (Modern)",
    question: "Who among the following was responsible for demarcating the borders between India and Pakistan during the partition in 1947?",
    options: ["Cyril Radcliffe", "Mortimer Durand", "Henry McMahon", "Arthur Belfour"], answer: 0,
    explanation: "Sir Cyril Radcliffe chaired the two Boundary Commissions set up under the Indian Independence Act, 1947. The boundary he drew across Punjab and Bengal is called the Radcliffe Line." },
  { id: "CDS_I_2025_GK_039", paper: "CDS I", year: 2025, qNum: 39, subject: "History (Medieval)",
    question: "What is the military-device referred to by the term manjaniq?",
    options: ["A device for loading field-guns with gunpowder", "Preparing cavalry for rapid charge", "A bolting device for strengthening the gates of forts", "A device for throwing stones (mangonel)"], answer: 3,
    explanation: "A manjaniq was a heavy stone-throwing siege engine (a mangonel or counterweight trebuchet) used in medieval warfare, including by the Delhi Sultanate, to batter fortifications." },
  { id: "CDS_I_2025_GK_010", paper: "CDS I", year: 2025, qNum: 10, subject: "Geography (World)",
    question: "River Danube does not flow through which one of the following capital cities in Europe?",
    options: ["Belgrade", "Budapest", "Prague", "Vienna"], answer: 2,
    explanation: "The Danube flows through four capitals: Vienna, Bratislava, Budapest and Belgrade. Prague stands on the Vltava, which belongs to the Elbe basin." },
  { id: "CDS_II_2025_GK_102", paper: "CDS II", year: 2025, qNum: 102, subject: "Geography (Economic)",
    question: "The Golden Quadrilateral Highway does not pass through which of the following cities?\n1. Bhubaneshwar\n2. Jaipur\n3. Lucknow\n4. Indore\nSelect the answer using the code given below:",
    options: ["1 and 2", "1 and 3", "2 and 3", "3 and 4"], answer: 3,
    explanation: "The Golden Quadrilateral links Delhi, Mumbai, Chennai and Kolkata and passes through Jaipur and Bhubaneswar. Lucknow and Indore are not on it." },
  { id: "CDS_II_2025_GK_095", paper: "CDS II", year: 2025, qNum: 95, subject: "Geography (Physical)",
    question: "The pattern of planetary winds largely depends upon which of the following factors?\n1. Latitudinal variation of atmospheric heating\n2. The distribution of continents and oceans\n3. The rotation of earth\nWhich of the above is/are correct?",
    options: ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], answer: 3,
    explanation: "Planetary winds are driven by latitudinal differences in solar heating, the contrast between land and ocean, and the Coriolis force from Earth's rotation." },
  { id: "CDS_II_2025_GK_002", paper: "CDS II", year: 2025, qNum: 2, subject: "Polity (Elections)",
    question: "Which one of the following features is correct about the ‘First Past the Post System’ of election?",
    options: ["A candidate who wins may not get the majority of votes", "More than one representative may be elected from one constituency", "Voters vote for the party, not the candidate", "Every party gets seats in the legislature in proportion to percentage of votes that it gets"], answer: 0,
    explanation: "Under First Past the Post the candidate with the most votes wins, even without an absolute majority." },
  { id: "CDS_I_2025_GK_081", paper: "CDS I", year: 2025, qNum: 81, subject: "Polity (Constitution)",
    question: "Which of the following Constitution Amendment Acts introduced GST (Goods and Services Tax) in course of inter-state trade or commerce?",
    options: ["Constitution (One Hundred and First Amendment) Act", "Constitution (One Hundred and Second Amendment) Act", "Constitution (One Hundred and Fourth Amendment) Act", "Constitution (One Hundred and Sixth Amendment) Act"], answer: 0,
    explanation: "The Constitution (101st Amendment) Act, 2016 introduced GST. It inserted Articles 246A and 269A, giving the Union and the States concurrent power to tax goods and services." },
  { id: "CDS_II_2025_GK_073", paper: "CDS II", year: 2025, qNum: 73, subject: "Economy",
    question: "The practice of reducing the size of a product while maintaining its sticker price is called:",
    options: ["Shrinkflation", "Reflation", "Disinflation", "Deflation"], answer: 0,
    explanation: "Shrinkflation is when a maker cuts the quantity or weight of a product but keeps the price, which hides a price rise." },
];

export const ENGLISH_SAMPLES: SampleQuestion[] = [
  { id: "CDS_I_2020_ENG_113", paper: "CDS I", year: 2020, qNum: 113, subject: "Direct and Indirect Speech",
    question: "Directions: Choose the correct indirect speech form of the given direct speech sentence.\n\nRaj said to Sheela, “The Sun rises in the east.”",
    options: ["Raj told Sheela that the Sun rose in the east.", "Raj told Sheela that the Sun rises in the east.", "Raj asked Sheela that the Sun rises in the east.", "Raj said to Sheela that the Sun has arisen in the east."], answer: 1,
    explanation: "A universal truth keeps the present tense when reported." },
  { id: "CDS_I_2022_ENG_066", paper: "CDS I", year: 2022, qNum: 66, subject: "Antonyms",
    question: "Directions: Choose the option opposite in meaning to the underlined word.\n\nMohan is quite __reticent__.",
    options: ["garrulous", "taciturn", "reserved", "quiet"], answer: 0,
    explanation: "‘Reticent’ means reserved and not speaking much. The opposite is ‘garrulous’, meaning talkative." },
  { id: "CDS_I_2022_ENG_054", paper: "CDS I", year: 2022, qNum: 54, subject: "Synonyms",
    question: "Directions: Choose the option nearest in meaning to the underlined word.\n\nWords of __endearment__ always touch me.",
    options: ["praise", "fondness", "conviction", "wisdom"], answer: 1,
    explanation: "‘Endearment’ is an expression of affection, so the nearest meaning is ‘fondness’." },
  { id: "CDS_I_2022_ENG_025", paper: "CDS I", year: 2022, qNum: 25, subject: "Idioms and Phrases",
    question: "Directions: Choose the most appropriate meaning of the idiom or phrase.\n\nTreading on eggshells",
    options: ["Taking care of eggs, to save the lives of young chicks", "Intending to grow very fast", "Making best bets in one’s trade", "To be careful in speech and actions"], answer: 3,
    explanation: "It means being very careful so as not to upset someone." },
  { id: "CDS_I_2022_ENG_113", paper: "CDS I", year: 2022, qNum: 113, subject: "Parts of Speech",
    question: "Directions: Find which part of speech the underlined word or phrase belongs to.\n\nI still cherish the memories of those __far-off__ days.",
    options: ["Preposition", "Conjunction", "Adjective", "Adverb"], answer: 2,
    explanation: "The part of speech depends on the job the word does. ‘Far-off’ describes ‘days’, so it is an adjective." },
  { id: "CDS_I_2022_ENG_094", paper: "CDS I", year: 2022, qNum: 94, subject: "Fill in the Blanks",
    question: "Directions: Choose the most appropriate word or group of words for the blank.\n\nPeople who are averse ______ hard work do not succeed in life.",
    options: ["to", "with", "of", "regarding"], answer: 0,
    explanation: "‘Averse’ takes the preposition ‘to’." },
  { id: "CDS_I_2022_ENG_086", paper: "CDS I", year: 2022, qNum: 86, subject: "Sentence Completion",
    question: "Directions: Choose the option that best completes the sentence.\n\nNo sooner did I arrive at the airport ______",
    options: ["then the flight took off.", "than the flight took off.", "did the flight take off.", "than the flight shall take off."], answer: 1,
    explanation: "‘No sooner … than’ is the fixed pattern. ‘Then’ is wrong." },
  { id: "CDS_I_2022_ENG_085", paper: "CDS I", year: 2022, qNum: 85, subject: "Sentence Completion",
    question: "Directions: Choose the option that best completes the sentence.\n\nHe would be happier ______",
    options: ["was he more honest.", "had he more honest.", "should he be more honest.", "were he more honest."], answer: 3,
    explanation: "‘Were he more honest’ is the inverted form of ‘if he were more honest’." },
  { id: "CDS_I_2022_ENG_007", paper: "CDS I", year: 2022, qNum: 7, subject: "Spotting Errors",
    question: "Directions: Find the part of the sentence that has an error. If there is no error, choose (d).\n\n__Full many a flower__ (a) __are born__ (b) __to blush unseen.__ (c) No error. (d)",
    options: ["(a)", "(b)", "(c)", "No error"], answer: 1,
    explanation: "‘Many a’ takes a singular noun and a singular verb: ‘many a flower is born’. Part (b) is wrong." },
  { id: "CDS_I_2022_ENG_003", paper: "CDS I", year: 2022, qNum: 3, subject: "Spotting Errors",
    question: "Directions: Find the part of the sentence that has an error. If there is no error, choose (d).\n\n__My mother is thinking__ (a) __that I should__ (b) __stop drinking.__ (c) No error. (d)",
    options: ["(a)", "(b)", "(c)", "No error"], answer: 0,
    explanation: "‘Think’ in the sense of ‘believe’ is not used in the continuous form. It should be ‘My mother thinks that…’. Part (a) is wrong." },
];
