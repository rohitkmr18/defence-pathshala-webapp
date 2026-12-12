from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part B General Knowledge, Q65-89 (publisher solved-paper reprint, English)
PH = "Science & Technology > Physics > "
CH = "Science & Technology > Chemistry > "
BI = "Science & Technology > Biology/Life Sciences > "
S2 = "2-Statement Combination"
CODE = "\n\nSelect the correct answer using the code given below:"
CM = PH + "Classical Mechanics, Motion & Gravitation"
EL = PH + "Electricity & Electric Circuits"
BC = BI + "Biological Classification & Diversity"
CY = BI + "Cytology & Cell Architecture"
AS = CH + "Atomic Structure, Isotopes & Periodicity"
IND = CH + "Industrial, Materials & Applied Chemistry"

Q(65, "Which one of the following correctly represents the SI unit of resistivity?", ["Ω", "Ω/m", "Ω cm", "Ω m"], "D", EL, 20,
  "Resistivity is ρ = RA/L, so its unit is ohm × metre² / metre = ohm metre (Ω m).\nAnswer: (d)", theme="SI unit of resistivity")
Q(66, "What is the current required to light a 60 W incandescent bulb in a domestic supply of 240 V?", ["0.5 A", "0.25 A", "1 A", "5 A"], "B", EL, 20,
  "Step 1: P = VI, so I = P / V.\nStep 2: I = 60 / 240 = 0.25 A.\nAnswer: (b)", theme="Current drawn by a bulb")
Q(67, "The magnetic field produced by a current-carrying straight wire at a point outside the wire depends",
  ["inversely on the distance from it", "directly on the distance from it", "inversely at short distances and directly at large distances from it", "directly on the distance (at short distances) and inversely on the distance (at long distances) from it"], "A",
  PH + "Magnetism & Electromagnetism", 30,
  "For a long straight wire B = μ₀I / 2πr, so the field outside varies inversely with the distance r.\nAnswer: (a)", theme="Field of a straight current-carrying wire")
Q(68, "What is the dimension of gravitational constant?", ["[ML³T⁻²]", "[M⁻¹L³T⁻²]", "[M²L⁻²T⁻²]", "[M²L⁻¹T⁻²]"], "B", PH + "Units, Dimensions & Measurement", 30,
  "Step 1: G = F r² / (m₁m₂).\nStep 2: Dimensions: [MLT⁻²][L²] / [M²] = [M⁻¹L³T⁻²].\nAnswer: (b)", theme="Dimensions of G")
Q(69, "A ball is thrown vertically upward with a speed of 40 m/s. The time taken by the ball to reach the maximum height would be approximately", ["2 s", "3 s", "4 s", "5 s"], "C", CM, 20,
  "Step 1: At the top v = 0, so t = u / g.\nStep 2: t = 40 / 10 = 4 s (about 4.1 s with g = 9.8 m/s²).\nAnswer: (c)", theme="Time to maximum height")
Q(70, "The time period of a 1 m long pendulum approximates to", ["6 s", "4 s", "2 s", "1 s"], "C", CM, 20,
  "Step 1: T = 2π√(L/g) with L = 1 m and g ≈ 9.8 m/s².\nStep 2: T ≈ 2π × 0.32 ≈ 2 s.\nAnswer: (c)", theme="Time period of a simple pendulum")
Q(71, "Which of the following statements about living and non-living being is/are correct?\n\n1. While living being can demonstrate growth and repair, non-living being cannot.\n\n2. While living being demonstrates metabolic processes, non-living being does not." + CODE,
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", BC, 15,
  "Growth with repair and metabolism are defining features of living things; non-living objects show neither.\nAnswer: (c)", pattern=S2, theme="Features of living things")
Q(72, "Which one of the following plant plastids stores starch, oil and protein granules?", ["Chloroplast", "Leucoplast", "Chromoplast", "Xanthoplast"], "B", CY, 20,
  "Leucoplasts are colourless plastids that store food: amyloplasts store starch, elaioplasts oils and aleuroplasts proteins.\nAnswer: (b)", theme="Storage plastids")
Q(73, "Which one of the following statements about 'vacuoles' is not correct?",
  ["In plants, there is a large central vacuole that may occupy 90% of total cell volume.", "In plant cells, vacuoles provide turgidity and rigidity.", "In Amoeba, vacuoles have role in nutrition.", "Vacuoles are absent in animal cells."], "D", CY, 25,
  "Animal cells do contain vacuoles, though they are small and numerous. The statement that they are absent is wrong; the other three are correct.\nAnswer: (d)", theme="Vacuoles in plant and animal cells")
Q(74, "In aquatic plants, large air sacs give them buoyancy effects. These sacs are surrounded by which one of the following types of tissues?",
  ["Parenchyma", "Collenchyma", "Sclerenchyma", "Complex tissue"], "A", BI + "Plant Anatomy, Transport & Physiology", 30,
  "The air spaces of aquatic plants are lined by aerenchyma, a form of parenchyma tissue.\nAnswer: (a)", theme="Aerenchyma in aquatic plants")
Q(75, "Which one of the following belongs to 'Pisces'?", ["Dogfish", "Jellyfish", "Silverfish", "Starfish"], "A", BC, 15,
  "Dogfish is a true fish (class Chondrichthyes). Jellyfish is a cnidarian, silverfish an insect and starfish an echinoderm.\nAnswer: (a)", theme="True fishes")
Q(76, "Which one of the following groups is called 'amphibians of plant kingdom'?", ["Bryophytes", "Thallophytes", "Pteridophytes", "Gymnosperms"], "A", BC, 15,
  "Bryophytes live on land but need water for fertilization, like amphibians, so they are called the amphibians of the plant kingdom.\nAnswer: (a)", theme="Amphibians of the plant kingdom")
Q(77, "Which one of the following is caused by a bacterial pathogen?", ["AIDS", "Dengue fever", "COVID-19", "Typhoid fever"], "D", BI + "Human Pathology, Immunology & Deficiency Diseases", 15,
  "AIDS, dengue and COVID-19 are viral. Typhoid fever is caused by the bacterium Salmonella typhi.\nAnswer: (d)", theme="Disease caused by bacteria")
Q(78, "The twinkling of a star is due to the atmospheric", ["diffraction of starlight", "reflection of starlight", "refraction of starlight", "dispersion of starlight"], "C", PH + "Geometrical & Physical Optics", 15,
  "Starlight passes through layers of air of changing density and is refracted by varying amounts, so the star's apparent brightness flickers.\nAnswer: (c)", theme="Twinkling of stars")
Q(79, "A mass M is dragged by a pulley on a horizontal plane by a force anti-parallel to its displacement. The work done in pulling the mass M is", ["zero", "positive", "infinite", "negative"], "D", CM, 20,
  "Work = F d cos θ. Anti-parallel means θ = 180°, so cos θ = −1 and the work is negative.\nAnswer: (d)", theme="Sign of work for opposing force")
Q(80, "A 5 N force is defined when a mass of 10 kg is accelerated with", ["5.0 cm/s²", "0.5 m/s²", "0.5 cm/s²", "5.0 m/s²"], "B", CM, 15,
  "Step 1: a = F / m.\nStep 2: a = 5 / 10 = 0.5 m/s².\nAnswer: (b)", theme="Acceleration from force and mass")
Q(81, "A boy of mass 52 kg jumps with a horizontal velocity of 2 m/s onto a stationary cart of mass 3 kg. The cart is fixed with frictionless wheels. Which one of the following would be the speed of the cart?",
  ["2.15 m/s", "1.89 m/s", "1.51 m/s", "2.51 m/s"], "B", CM, 35,
  "Step 1: Momentum is conserved: 52 × 2 = (52 + 3) v.\nStep 2: v = 104 / 55 ≈ 1.89 m/s.\nAnswer: (b)", theme="Momentum conservation with a cart")
Q(82, "The energy possessed by a body due to its change in position or shape is called", ["thermal energy", "potential energy", "kinetic energy", "electric energy"], "B", CM, 10,
  "Energy stored because of a body's position or shape is potential energy.\nAnswer: (b)", theme="Definition of potential energy")
Q(83, "A sound wave has a frequency of 1 kHz and wavelength 50 cm. How long will it take to travel 1 km?", ["5 s", "4 s", "3 s", "2 s"], "D", PH + "Waves, Acoustics & Electromagnetic Spectrum", 30,
  "Step 1: Speed v = fλ = 1000 × 0.5 = 500 m/s.\nStep 2: Time = 1000 / 500 = 2 s.\nAnswer: (d)", theme="Speed and travel time of sound")
Q(84, "For an element with atomic number 35, which one of the following will be the correct number of electrons in its valence shell based on Bohr's model of an atom?", ["1", "3", "5", "7"], "D", AS, 30,
  "Atomic number 35 gives 2, 8, 18, 7: seven electrons in the outer shell (bromine).\nAnswer: (d)", theme="Valence electrons of bromine")
Q(85, "Which one of the following is not an example of a redox reaction?", ["AlCl₃ + 3H₂O → Al(OH)₃ + 3HCl", "2NaH → 2Na + H₂", "4Fe + 3O₂ → 2Fe₂O₃", "CuSO₄ + Zn → Cu + ZnSO₄"], "A", CH + "Chemical Reactions, Stoichiometry & Energetics", 30,
  "In AlCl₃ + 3H₂O → Al(OH)₃ + 3HCl no oxidation state changes (hydrolysis). The others involve electron transfer.\nAnswer: (a)", theme="Spotting a non-redox reaction")
Q(86, "Which one of the following allotropes of carbon is isomorphous with crystalline silicon?", ["Coke", "Diamond", "Graphite", "Coal"], "B", CH + "Organic Chemistry & Carbon Compounds", 25,
  "Crystalline silicon has the same tetrahedral covalent structure as diamond, so they are isomorphous.\nAnswer: (b)", theme="Diamond and silicon structures")
Q(87, "Which one of the following is the colour of hydrogen gas?", ["Light yellow", "Orange", "Black", "Colourless"], "D", CH + "Chemical Composition & Classification", 10,
  "Hydrogen is a colourless, odourless gas.\nAnswer: (d)", theme="Colour of hydrogen")
Q(88, "Which one of the following is not a pigment?", ["Zinc oxide", "Chalk", "White lead", "Silica"], "D", IND, 35,
  "Zinc oxide (zinc white), chalk (whiting) and white lead are white pigments used in paints. Silica is used as a filler or extender rather than a pigment.\nAnswer: (d)", theme="White pigments")
F(88, "Chalk and silica can both act as extender pigments; DP follows the printed key (d)")
Q(89, "Which one of the following statements about fertilizers is not correct?",
  ["Urea is a phosphorus-containing fertilizer.", "Application of fertilizer to the soil increases fertility of the soil.", "Urea can be prepared by action of ammonia and carbon dioxide under high pressure and at high temperature.", "Urea contains more nitrogen than other fertilizers."], "A", IND, 25,
  "Urea, CO(NH₂)₂, is a nitrogen fertilizer with about 46% nitrogen; it contains no phosphorus.\nAnswer: (a)", theme="Urea as a nitrogen fertilizer")
