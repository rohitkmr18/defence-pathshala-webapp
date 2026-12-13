from qfmt import Q, P, F, W

# NDA II 2022 GAT, Set A (DFRG-U-TAG), Part B General Knowledge, Q51-73 (English pages 11-17, odd)
PH = "Science & Technology > Physics > "
CH = "Science & Technology > Chemistry > "
BI = "Science & Technology > Biology/Life Sciences > "
SP = "Science & Technology > Space Technology & Astronomy > "
PG = "Geography > Physical Geography > "
IG = "Geography > Indian Geography > "
WG = "Geography > World Geography > "
EG = "Geography > Economic Geography > "
HG = "Geography > Human Geography > "
AH = "History > Ancient History > "
MD = "History > Medieval History > "
MH = "History > Modern History > "
WH = "History > World History > "
AC = "History > Art & Culture > "
PO = "Polity > "
EC = "Economy > "
EV = "Environment > "
CA = "Current Affairs > "
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
S4 = "4-Statement Combination"
SC = "Statement Count"
MT = "Match the Following"
CHR = "Chronology"
AR = "Assertion-Reason"


def g(n, stem, opts, key, node, diff, expl, theme="", pattern="Single MCQ"):
    Q(n, stem, opts, key, node, diff, expl + "\nAnswer: (" + key.lower() + ")", pattern=pattern, theme=theme)


STD2 = ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]

g(51, "Which one of the following was composed by Harishena?",
  ["Nashik Inscription of Gautami Balashri", "Prayaga Prashasti of Samudragupta", "Deopara Prashasti of Vijayasena", "Hathigumpha Inscription of Kharavela"], "B",
  AH + "Literature, Science & Inscriptions", 25,
  "Harishena, the court poet of Samudragupta, composed the Prayaga Prashasti (Allahabad pillar inscription). The Nashik inscription was issued by Gautami Balashri, the Deopara one is of the Sena king Vijayasena, and the Hathigumpha inscription is of Kharavela.", "Harishena's composition")
g(52, "Consider the following events:\n\n1. Establishment of the Planning Commission\n2. Formation of the National Development Council (NDC)\n3. Approval of the First Five-Year Plan by the NDC\n4. Constitution of the National Planning Committee\n\nWhich one of the following is the correct sequence of the above events?",
  ["1-2-3-4", "2-1-3-4", "4-1-2-3", "1-4-2-3"], "C", EC + "Development & Welfare > Economic Planning".replace("Economy > ", ""), 30,
  "The National Planning Committee was constituted in 1938, the Planning Commission was set up in March 1950, the NDC was formed in August 1952, and the NDC approved the First Five-Year Plan in December 1952. The order is 4-1-2-3.", "Order of planning milestones", CHR)
g(53, "Which one of the following battles could be seen as laying the formal foundation of the British Raj in India?",
  ["Third Battle of Panipat", "Battle of Plassey", "Battle of Buxar", "Revolt of 1857"], "C", MH + "European Expansion & Company Rule", 35,
  "Plassey (1757) gave the Company control of Bengal in practice, but Buxar (1764) and the Treaty of Allahabad (1765), which gave the Company the Diwani of Bengal, Bihar and Odisha, formalised its political authority, so Buxar is read as the formal foundation.", "Formal foundation of British rule")
F(53, "Plassey is the common textbook answer for the start of British power; the key (c) Buxar rests on the word 'formal'. DP key is solved by reasoning, not UPSC's key; second look advised.")
g(54, "Where in South India did the British East India Company construct a trading post in 1639?",
  ["Cuddalore", "Madraspatam", "Kalahasti", "Karwar"], "B", MH + "European Expansion & Company Rule", 20,
  "In 1639 Francis Day obtained a grant at Madraspatam, where the Company built Fort St George, the nucleus of Madras.", "Company post of 1639")
g(55, "Which of the following statements is/are correct?\n\n1. The Dutch East India Company was formed after the formation of the British East India Company.\n2. Vasco da Gama reached Calicut in 1498.\n\nSelect the correct answer using the code given below.",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", MH + "European Expansion & Company Rule", 20,
  "The English East India Company was chartered in 1600 and the Dutch East India Company in 1602, so statement 1 is true. Vasco da Gama landed at Calicut in May 1498, so statement 2 is true.", "East India Companies and Vasco da Gama", S2)
g(56, "In India, a cultivable land which is left uncultivated for more than a year but less than five years is labelled as",
  ["cultivable wasteland", "current fallow", "fallow other than current fallow", "barren and wasteland"], "C", IG + "Agriculture & Crops", 25,
  "Land left uncultivated for one to five years is classed as 'fallow other than current fallow'; current fallow is left for one year or less, and cultivable wasteland has been uncultivated for more than five years.", "Land-use categories")
g(57, "The major portion of the Great Artesian Basin in Australia is located in",
  ["Western Australia", "Victoria", "Queensland", "Northern Territory"], "C", WG + "World Regional Geography", 25,
  "Most of the Great Artesian Basin lies under Queensland, with parts in New South Wales, South Australia and the Northern Territory.", "Great Artesian Basin")
g(58, "Which of the following statements is/are correct?\n\n1. India has one of the longest navigable inland water networks in the world.\n2. Inland waterways presently help in transporting about 25 percent of the total cargo movement.\n3. About 111 inland waterways have been declared as National Waterways under the National Waterways Act, 2016.\n\nSelect the correct answer using the code given below.",
  ["1, 2 and 3", "1 and 2 only", "3 only", "1 and 3 only"], "D", IG + "Transport & Connectivity", 35,
  "India has one of the world's longest navigable inland waterway networks (statement 1 is true), and the National Waterways Act, 2016 declared 111 waterways as National Waterways (statement 3 is true). Inland waterways carry only a small share of cargo, nowhere near 25 percent, so statement 2 is false.", "Inland waterways of India", S3)
g(59, "Match List-I with List-II and select the correct answer using the code given below the Lists:\n\nList-I (Railway Zone): A. East Central; B. North Eastern; C. Northeast Frontier; D. North Western\nList-II (Headquarters): 1. Gorakhpur; 2. Jaipur; 3. Hajipur; 4. Maligaon",
  ["A-3, B-1, C-4, D-2", "A-3, B-4, C-1, D-2", "A-2, B-1, C-4, D-3", "A-2, B-4, C-1, D-3"], "A", IG + "Transport & Connectivity", 25,
  "East Central Railway is headquartered at Hajipur (A-3), North Eastern at Gorakhpur (B-1), Northeast Frontier at Maligaon (C-4) and North Western at Jaipur (D-2).", "Railway zone headquarters", MT)
g(60, "Which one of the following statements about earthquake waves is not correct?",
  ["P waves move faster and are the first to arrive at the surface.", "P waves can travel through gaseous, liquid and solid materials.", "Seismographs located beyond 145° from epicentre can record the arrival of P waves.", "P waves have maximum area covered under its shadow zone."], "D",
  PG + "Earth Interior & Geotectonics", 30,
  "P waves are the fastest, arrive first and pass through all states of matter, and they are recorded again beyond 145° after refraction through the core. The P-wave shadow zone (105° to 145°) is smaller than the S-wave shadow zone, which covers the whole far side beyond 105°, so statement (d) is the incorrect one.", "Seismic waves and shadow zones")
g(61, "The commercial unit of electrical energy is kilowatt-hour (kWh), which is equal to",
  ["3.6 × 10⁶ J", "3.6 × 10³ J", "10³ J", "1 J"], "A", PH + "Units, Dimensions & Measurement", 15,
  "1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J.", "Kilowatt-hour in joules")
g(62, "Which one of the following statements regarding a current-carrying solenoid is not correct?",
  ["The magnetic field inside the solenoid is uniform.", "The current-carrying solenoid behaves like a bar magnet.", "The magnetic field inside the solenoid increases with increase in current.", "If a soft iron bar is inserted inside the solenoid, the magnetic field remains the same."], "D",
  PH + "Magnetism & Electromagnetism", 25,
  "Inserting a soft iron core greatly strengthens the field inside a solenoid because the core becomes magnetised, so the field does not remain the same.", "Solenoid properties")
g(63, "An object is made of two equal parts by volume; one part has density ρ₀ and the other part has density 2ρ₀. What is the average density of the object?",
  ["3ρ₀", "(3/2)ρ₀", "ρ₀", "(1/2)ρ₀"], "B", PH + "Fluid Mechanics & Properties of Fluids", 25,
  "For equal volumes V each, total mass = ρ₀V + 2ρ₀V = 3ρ₀V and total volume = 2V, so the average density is 3ρ₀/2.", "Average density of a composite object")
g(64, "A pressure cooker cooks food faster by",
  ["increasing the boiling point of water", "decreasing the boiling point of water", "increasing the melting point of water", "decreasing the melting point of water"], "A", PH + "Thermodynamics, Heat & Kinetic Theory", 15,
  "Raised pressure inside the sealed cooker raises the boiling point of water, so food cooks at a higher temperature and faster.", "Pressure cooker principle")
g(65, "Which one of the following wavelengths corresponds to the wavelength of X-rays?",
  ["500 nm", "5000 nm", "100 nm", "1 nm"], "D", PH + "Waves, Acoustics & Electromagnetic Spectrum", 25,
  "X-rays have wavelengths of roughly 0.01 nm to 10 nm, so 1 nm fits; 100 nm is ultraviolet, 500 nm is visible light and 5000 nm is infrared.", "Wavelength of X-rays")
g(66, "An electric bulb is connected to 220 V generator. The current drawn is 600 mA. What is the power of the bulb?",
  ["132 W", "13.2 W", "1320 W", "13200 W"], "A", PH + "Electricity & Electric Circuits", 15,
  "P = VI = 220 V × 0.6 A = 132 W.", "Power from voltage and current")
g(67, "When the pitch of sound increases, which one of the following increases?",
  ["Intensity", "Loudness", "Wavelength", "Frequency"], "D", PH + "Waves, Acoustics & Electromagnetic Spectrum", 15,
  "Pitch depends on frequency; a higher pitch means a higher frequency (and a shorter wavelength).", "Pitch and frequency")
g(68, "Which one of the following is the correct reactivity series with water?",
  ["Zinc > Iron > Lead > Copper", "Copper > Lead > Zinc > Iron", "Copper > Zinc > Iron > Lead", "Zinc > Copper > Iron > Lead"], "A", CH + "Metals, Non-Metals & Metallurgy", 25,
  "In the reactivity series the order is zinc, iron, lead, copper from the most to the least reactive.", "Reactivity series", pattern="Ordering/Sequence")
g(69, "Which one of the following metals floats in cold water?",
  ["Magnesium", "Calcium", "Potassium", "Copper"], "C", CH + "Metals, Non-Metals & Metallurgy", 25,
  "Potassium is less dense than water and reacts vigorously with it, floating on the surface; magnesium, calcium and copper are denser and sink.", "Metal that floats on water")
g(70, "Which one of the following solutions is not capable of conducting electricity?",
  ["Copper sulphate", "Sodium chloride", "Sugar", "Sodium hydroxide"], "C", CH + "Chemical Composition & Classification", 15,
  "Copper sulphate, sodium chloride and sodium hydroxide are electrolytes that give free ions in solution. Sugar dissolves as neutral molecules, so its solution does not conduct.", "Conducting and non-conducting solutions")
g(71, "To help deep-sea divers breathe, they carry cylinders of oxygen mixed with",
  ["chlorine", "helium", "nitrogen", "ozone"], "B", CH + "Industrial, Materials & Applied Chemistry", 20,
  "Divers breathe oxygen mixed with helium, which dissolves far less in blood than nitrogen and avoids nitrogen narcosis and the bends.", "Breathing gas for deep-sea divers")
g(72, "Which of the following compounds undergoes/undergo thermal decomposition?",
  ["Zinc oxide", "Silver oxide and zinc oxide", "Silver oxide", "Magnesium oxide"], "C", CH + "Chemical Reactions, Stoichiometry & Energetics", 30,
  "Silver oxide breaks down on heating into silver and oxygen. Zinc oxide and magnesium oxide are very stable and do not decompose on ordinary heating.", "Thermal decomposition of oxides")
g(73, "The transfer of electrical signals by nerve cells in human body is enabled by",
  ["sodium", "potassium", "iron", "sodium and potassium"], "D", BI + "Human Anatomy & Systemic Physiology", 20,
  "Nerve impulses travel by movement of sodium and potassium ions across the neuron membrane (the sodium-potassium pump and action potential).", "Ions in nerve signalling")
