from qfmt import Q, P, F, W

# NDA II 2022 GAT, Set A (DFRG-U-TAG), Part B General Knowledge, Q98-122 (English pages 27-33, odd)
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


g(98, "The amplitude of sound waves is measured in the units of",
  ["pressure", "distance", "time", "speed"], "A", PH + "Waves, Acoustics & Electromagnetic Spectrum", 25,
  "A sound wave is a pressure wave, so its amplitude is the maximum change in pressure from the mean and is measured in pressure units such as pascal.", "Amplitude of sound")
g(99, "A current of 0.6 A is drawn by an electric bulb for 10 minutes. Which one of the following is the amount of electric charge that flows through the circuit?",
  ["6 C", "0.6 C", "360 C", "36 C"], "C", PH + "Electricity & Electric Circuits", 20,
  "Q = It = 0.6 A × (10 × 60 s) = 360 C.", "Charge from current and time")
g(100, "A DC generator works on the principle of",
  ["Ohm's law", "Joule's law of heating", "Faraday's laws of electromagnetic induction", "None of the above"], "C", PH + "Magnetism & Electromagnetism", 15,
  "A generator produces an emf by rotating a coil in a magnetic field, which is electromagnetic induction described by Faraday's laws.", "Principle of a DC generator")
g(101, "The presence of magnetic field can be determined using which one of the following instruments?",
  ["Ammeter", "Voltmeter", "Magnetic needle", "Motor"], "C", PH + "Magnetism & Electromagnetism", 15,
  "A small magnetic needle deflects when placed in a magnetic field, so it detects the field's presence and direction.", "Detecting a magnetic field")
g(102, "Which one of the following statements about speed and velocity is correct?",
  ["Speed and velocity both are vector quantities.", "Speed and velocity both are scalar quantities.", "Speed is vector quantity and velocity is scalar quantity.", "Speed is scalar quantity and velocity is vector quantity."], "D",
  PH + "Classical Mechanics, Motion & Gravitation", 10,
  "Speed has only magnitude, so it is a scalar; velocity has magnitude and direction, so it is a vector.", "Speed versus velocity")
g(103, "Bronze is an alloy of",
  ["Cu and Zn", "Cu and Sn", "Zn and Mg", "Fe and Cu"], "B", CH + "Industrial, Materials & Applied Chemistry", 10,
  "Bronze is mainly copper (Cu) and tin (Sn); copper and zinc make brass.", "Composition of bronze")
g(104, "Which one of the following salts does not possess water of crystallization?",
  ["Potassium permanganate", "Blue vitriol", "Washing soda", "Mohr's salt"], "A", CH + "Acids, Bases, pH & Commercial Inorganic Salts", 25,
  "Blue vitriol is CuSO₄·5H₂O, washing soda is Na₂CO₃·10H₂O and Mohr's salt is FeSO₄·(NH₄)₂SO₄·6H₂O. Potassium permanganate, KMnO₄, is anhydrous.", "Salts with water of crystallisation")
g(105, "Bee sting leaves an acid which causes pain and irritation. The acid released is",
  ["tartaric acid", "citric acid", "ethanoic acid", "methanoic acid"], "D", CH + "Acids, Bases, pH & Commercial Inorganic Salts", 15,
  "A bee sting injects methanoic (formic) acid, which can be eased with a mild base such as baking soda.", "Acid in a bee sting")
g(106, "Liquid vegetable oils are converted to solid margarine by the use of",
  ["hydrogen gas", "chlorine gas", "carbon dioxide gas", "oxygen gas"], "A", CH + "Industrial, Materials & Applied Chemistry", 15,
  "Unsaturated vegetable oils are hydrogenated, adding hydrogen over a nickel catalyst, to form saturated solid fats like margarine.", "Hydrogenation of oils")
g(107, "The number of structural isomers of pentane is",
  ["5", "4", "2", "3"], "D", CH + "Organic Chemistry & Carbon Compounds", 20,
  "C₅H₁₂ has three structural isomers: n-pentane, isopentane (2-methylbutane) and neopentane (2,2-dimethylpropane).", "Isomers of pentane")
g(108, "Vapours of sulphur escaping from a volcano often form a crust on the rocks. The process involved is an example of",
  ["condensation", "precipitation", "deposition", "evaporation"], "C", CH + "States of Matter & Phase Behaviour", 25,
  "Sulphur vapour cools on the rocks and turns directly into solid, a gas-to-solid change called deposition.", "Gas to solid change")
g(109, "Dry ice is used on a performing stage to produce mist in air. The process involved is an example of",
  ["sublimation", "evaporation", "condensation", "precipitation"], "A", CH + "States of Matter & Phase Behaviour", 25,
  "Dry ice is solid carbon dioxide, which changes directly to gas on warming, i.e. sublimation; the mist is water vapour cooled by the cold gas.", "Dry ice on stage")
F(109, "The visible mist forms when water vapour condenses, so (c) condensation can also be argued. Keyed (a) sublimation as the process involving dry ice; second look advised.")
g(110, "C₄H₈ belongs to the homologous series of",
  ["alkanes", "alkenes", "alkynes", "cycloalkanes"], "B", CH + "Organic Chemistry & Carbon Compounds", 20,
  "The general formula CₙH₂ₙ fits the alkene series (butene, C₄H₈). Cyclobutane has the same formula, so a cycloalkane also fits the formula.", "Homologous series of C4H8")
W(110, "Two options fit the formula: C4H8 is an alkene (butene) and also a cycloalkane (cyclobutane). Proposed fix: change the stem to 'The open-chain hydrocarbon C4H8 belongs to the homologous series of', key (b).")
g(111, "The protein-digesting enzyme secreted by the stomach wall in case of mammals is called",
  ["chitinase", "amylase", "pepsin", "trypsin"], "C", BI + "Human Anatomy & Systemic Physiology", 10,
  "Pepsin, secreted by the gastric glands, digests proteins in the acidic stomach; trypsin acts in the intestine.", "Stomach protease")
g(112, "Which one of the following will be resulted when an animal cell is surrounded by a medium with lower concentration of water?",
  ["Cell will lose water", "No change in movement of water", "Cell will gain water", "Cell will swell up"], "A", BI + "Cytology & Cell Architecture", 20,
  "A medium with lower water concentration is hypertonic, so water leaves the cell by osmosis and the cell shrinks.", "Osmosis in a hypertonic medium")
g(113, "The digestive enzymes are present in",
  ["mitochondria", "vacuoles", "lysosomes", "ribosomes"], "C", BI + "Cytology & Cell Architecture", 15,
  "Lysosomes contain hydrolytic digestive enzymes that break down worn-out organelles and foreign material.", "Digestive enzymes in the cell")
g(114, "After fertilization, the fruit and the seed are produced by",
  ["ovule and ovary, respectively", "ovary and ovule, respectively", "ovary, no ovule required", "ovule, no ovary required"], "B", BI + "Plant Anatomy, Transport & Physiology", 20,
  "After fertilisation the ovary develops into the fruit and the ovule develops into the seed.", "Fruit and seed formation")
g(115, "Which among the following has initiated a nationwide flagship campaign 'Puneet Sagar Abhiyan' to clean seashores/beaches and other water bodies of plastic and other waste materials?",
  ["Indian Coast Guard", "National Cadet Corps (NCC)", "Indian Navy", "Swachh Bharat Mission"], "B", CA + "Environment & Ecology > Environmental Governance".replace("Current Affairs > ", ""), 25,
  "The National Cadet Corps launched the nationwide 'Puneet Sagar Abhiyan' in 2022 to clean beaches and water bodies of plastic waste.", "Puneet Sagar Abhiyan")
g(116, "Which among the following was the host country of the United Nations World Environment Day, 2022?",
  ["Canada", "Sweden", "South Africa", "Brazil"], "B", CA + "Environment & Ecology > Environmental Governance".replace("Current Affairs > ", ""), 20,
  "Sweden hosted World Environment Day 2022 under the theme 'Only One Earth', marking 50 years of the Stockholm conference.", "World Environment Day 2022")
g(117, "Which of the following Indian Naval Ships were decommissioned in June 2022?",
  ["INS Ganga and INS Nipat", "INS Nishank and INS Akshay", "INS Khukri and INS Sandhayak", "INS Gomati and INS Ranjit"], "B", CA + "Defence & Security > Defence Technology".replace("Current Affairs > ", ""), 25,
  "INS Nishank, a Veer-class missile vessel, and INS Akshay, an Abhay-class corvette, were decommissioned on 3 June 2022 at Naval Dockyard, Mumbai, after about 32 years of service.", "Naval ships decommissioned in June 2022")
g(118, "India signed a deal with which one of the following countries to supply MH-60R helicopters to the Indian Navy?",
  ["Israel", "France", "Russia", "USA"], "D", CA + "Defence & Security > Defence Institutions & Agreements".replace("Current Affairs > ", ""), 15,
  "The MH-60R Seahawk multi-role helicopters are made by Lockheed Martin, and India signed the deal with the USA in 2020.", "MH-60R helicopters")
g(119, "With reference to India's defence, the terms 'Surat' and 'Udaygiri' refer to",
  ["coast guard patrol boats", "cargo helicopters", "maritime patrol aircrafts", "warships"], "D", CA + "Defence & Security > Defence Technology".replace("Current Affairs > ", ""), 25,
  "INS Surat is a Project 15B guided-missile destroyer and INS Udaygiri a Project 17A stealth frigate; both are warships of the Indian Navy.", "Surat and Udaygiri")
g(120, "Who among the following laid the foundation of the Vijayanagara Empire?",
  ["Harihara and Bukka", "Krishnadeva Raya", "Rama Raya", "Virupaksha Raya"], "A", MD + "Vijayanagara & Deccan", 10,
  "The brothers Harihara I and Bukka founded the Vijayanagara Empire in 1336.", "Founders of Vijayanagara")
g(121, "The book, Kalila wa Dimna is an Arabic translation of the",
  ["Hitopadesha", "Panchatantra", "Suryasiddhanta", "Kathasaritsagar"], "B", AH + "Literature, Science & Inscriptions", 20,
  "Kalila wa Dimna is the Arabic version of the Panchatantra, translated from Middle Persian in the 8th century.", "Arabic translation of the Panchatantra")
g(122, "Who among the following initiated the Bhoodan Movement?",
  ["Ram Prasad Bismil", "Vinoba Bhave", "Mahatma Gandhi", "Kanhu Murmu"], "B", MH + "Post-Independence India", 10,
  "Vinoba Bhave began the Bhoodan (land gift) movement in 1951 at Pochampally, Telangana.", "Bhoodan Movement")
