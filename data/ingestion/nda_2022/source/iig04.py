from qfmt import Q, P, F, W

# NDA II 2022 GAT, Set A (DFRG-U-TAG), Part B General Knowledge, Q123-139 (English pages 35-39, odd)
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


g(123, "Which one of the following rivers in India was not crossed by Alexander and his army?",
  ["Hyphasis", "Acesines", "Hydraotes", "Hydaspes"], "A", AH + "Mahajanapadas & Magadha", 25,
  "Alexander crossed the Hydaspes (Jhelum), Acesines (Chenab) and Hydraotes (Ravi), but his army refused to go beyond the Hyphasis (Beas), so he turned back there.", "Rivers crossed by Alexander")
g(124, "Who among the following has described the medieval Indian postal system as of two kinds, the horse-post called 'Uluq' and the foot-post called 'Dawa'?",
  ["Al-Biruni", "Duarte Barbosa", "Ibn Battuta", "Seydi Ali Reis"], "C", MD + "Delhi Sultanate", 25,
  "The Moroccan traveller Ibn Battuta, who visited the Delhi Sultanate under Muhammad bin Tughluq, described the horse post (uluq) and the foot post (dawa).", "Medieval postal system")
g(125, "At which among the following Harappan sites are fire altars found?",
  ["Kalibangan", "Harappa", "Mohenjo-daro", "Rakhi Garhi"], "A", AH + "Indus Valley Civilization", 25,
  "Kalibangan in Rajasthan is the classic Harappan site with rows of fire altars; Harappa and Mohenjo-daro are known for granaries and the Great Bath.", "Fire altars at Harappan sites")
F(125, "Fire altars have also been reported from Rakhi Garhi; keyed (a) Kalibangan as the standard textbook answer. Second look advised.")
g(126, "Consider the following statements on computation of density:\n\n1. Physiological density can be computed by dividing the total population by the net cultivable area.\n2. Agricultural density can be computed by dividing the total agricultural population by the net cultivable area.\n3. Population density can be computed by dividing the total population by the total area.\n\nHow many of the above statements is/are correct?",
  ["1", "2", "3", "None"], "C", HG + "Settlement Geography", 30,
  "Physiological density is total population per unit of net cultivated (arable) area, agricultural density is the agricultural population per unit of the same area, and population (arithmetic) density is total population per unit of total area, so all three statements are correct.", "Types of population density", SC)
g(127, "The formation of 'tors' on small rocky hills is associated with which among the following?",
  ["Granite", "Limestone", "Alluvial", "Dolomite"], "A", PG + "Geomorphology & Earth Surface Processes", 25,
  "Tors are rounded boulder piles left by weathering along joints in massive crystalline rock, typically granite.", "Tors and granite")
g(128, "Consider the following statements about anticyclones:\n\n1. Anticyclones are high pressure systems.\n2. Air in the centre of the system must be subsiding.\n3. Anticyclones are characterized by converging winds.\n\nHow many of the above statements is/are correct?",
  ["1", "2", "3", "None"], "B", PG + "Atmospheric Circulation", 30,
  "An anticyclone is a high-pressure system in which air subsides at the centre and spreads out near the surface, so winds diverge rather than converge. Statements 1 and 2 are correct and 3 is wrong.", "Features of anticyclones", SC)
g(129, "Which of the following statements is/are correct?\n\n1. The Earth's crust is brittle in nature.\n2. The mean thickness of the oceanic crust is 15 km, whereas that of the continental crust is around 30 km.\n\nSelect the correct answer using the code given below.",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", PG + "Earth Interior & Geotectonics", 30,
  "The crust is a brittle outer layer, so statement 1 is correct. The oceanic crust averages about 5 km thick (not 15 km), while the continental crust averages about 30 km, so statement 2 is wrong.", "Earth's crust", S2)
g(130, "In January 2020, the administration of which of the following Union Territories has been merged together?",
  ["Daman and Diu and Puducherry", "Puducherry and Dadra and Nagar Haveli", "Puducherry and Andaman and Nicobar Islands", "Dadra and Nagar Haveli and Daman and Diu"], "D", IG + "Political Geography of India", 15,
  "From 26 January 2020 the two Union Territories Dadra and Nagar Haveli and Daman and Diu were merged into one Union Territory.", "Merger of Union Territories")
g(131, "Two convex lenses have focal lengths of 50 cm and 25 cm, respectively. If these two lenses are placed in contact, then the net power of this combination will be equal to",
  ["+2 dioptre", "+6 dioptre", "-6 dioptre", "+3 dioptre"], "B", PH + "Geometrical & Physical Optics", 20,
  "Power P = 1/f in metres: 1/0.5 = +2 D and 1/0.25 = +4 D. Powers add for lenses in contact, giving +6 D.", "Power of lenses in contact")
g(132, "Which one of the following terms cannot represent electrical power in a circuit?",
  ["VI", "I²/R", "I²R", "V²/R"], "B", PH + "Electricity & Electric Circuits", 20,
  "Electrical power is VI, which equals I²R and V²/R. The term I²/R has no such meaning, so it cannot represent power.", "Expressions for electrical power")
g(133, "The refractive index of crown glass is close to 3/2. If the speed of light in air is c, then the speed of light in the crown glass will be close to",
  ["(3/2)c", "(4/9)c", "(2/3)c", "(9/4)c"], "C", PH + "Geometrical & Physical Optics", 15,
  "Speed in a medium v = c/n = c/(3/2) = (2/3)c.", "Speed of light in glass")
g(134, "The volume of a sealed packet is 1 litre and its mass is 800 g. The packet is first put inside water with density 1 g cm⁻³ and then in another liquid B with density 1.5 g cm⁻³. Then which one of the following statements holds true?",
  ["The packet will float in both water and liquid B.", "The packet will sink in both water and liquid B.", "The packet will sink in water but will float in liquid B.", "The packet will float in water and sink in liquid B."], "A", PH + "Fluid Mechanics & Properties of Fluids", 20,
  "The packet's density is 800 g / 1000 cm³ = 0.8 g cm⁻³, which is below both 1 g cm⁻³ and 1.5 g cm⁻³, so it floats in both liquids.", "Floating of a sealed packet")
g(135, "A simple pendulum having bob of mass m and length of string l has time period of T. If the mass of the bob is doubled and the length of the string is halved, then the time period of this pendulum will be",
  ["T", "T/√2", "2T", "√2 T"], "B", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "T = 2π√(l/g) does not depend on the mass. Halving the length divides T by √2, giving T/√2.", "Time period of a simple pendulum")
g(136, "In which one of the following devices, the light energy is converted into the electrical energy?",
  ["Light-emitting diode", "Laser diode", "Solar cell", "Transistor"], "C", PH + "Energy & Power Technologies", 15,
  "A solar cell (photovoltaic cell) converts light into electrical energy; LEDs and laser diodes do the reverse.", "Light to electrical energy")
g(137, "Which one of the following is not a power of Panchayats under Article 243G?",
  ["Land improvement", "Implementation of land reforms", "Land consolidation and soil conservation", "Regulation of land revenue"], "D", PO + "Local Government > Panchayati Raj".replace("Polity > ", ""), 30,
  "Article 243G links Panchayat functions to the Eleventh Schedule, which lists land improvement, implementation of land reforms, land consolidation and soil conservation. Regulation of land revenue is not in that list.", "Eleventh Schedule functions")
g(138, "Match List-I with List-II and select the correct answer using the code given below the Lists:\n\nList-I (Mahamatta): A. Anta-mahamatta; B. Ithijhakha-mahamatta; C. Dhamma-mahamatta; D. Nagalaviyohalaka-mahamatta\nList-II (Function): 1. Women's welfare; 2. Spread of Dhamma; 3. Associated with city administration; 4. In-charge of frontier areas",
  ["A-3, B-2, C-1, D-4", "A-3, B-1, C-2, D-4", "A-4, B-1, C-2, D-3", "A-4, B-2, C-1, D-3"], "C", AH + "Mahajanapadas & Magadha", 30,
  "Anta-mahamattas looked after frontier areas (A-4), Ithijhakha-mahamattas looked after women's welfare (B-1), Dhamma-mahamattas spread the Dhamma (C-2) and Nagalaviyohalaka-mahamattas handled city administration (D-3).", "Mahamattas of Ashoka's administration", MT)
g(139, "Who among the following is the author of the Hastyayurveda?",
  ["Palakapya", "Vagbhata", "Sushruta", "Charaka"], "A", AH + "Literature, Science & Inscriptions", 25,
  "The Hastyayurveda, a treatise on the diseases and care of elephants, is attributed to Palakapya.", "Author of the Hastyayurveda")
