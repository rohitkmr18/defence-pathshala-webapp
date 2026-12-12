from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part B General Knowledge, Q51-64 (publisher solved-paper reprint, English)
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
CODE = "\n\nSelect the correct answer using the code given below:"

Q(51, "What is the mass of a material, whose specific heat capacity is 400 J/(kg °C) for a rise in temperature from 15 °C to 25 °C, when heat received is 20 kJ?",
  ["0.1 kg", "1 kg", "10 kg", "5 kg"], "D", PH + "Thermodynamics, Heat & Kinetic Theory", 25,
  "Step 1: Q = mcΔT, so m = Q / (cΔT).\nStep 2: m = 20000 / (400 × 10) = 5 kg.\nAnswer: (d)", theme="Mass from heat, specific heat and temperature rise")
Q(52, "The specific heat of vaporization of a substance is the quantity of heat needed to change unit mass from",
  ["liquid to vapour with a change of temperature", "liquid to vapour without a change of temperature", "vapour to liquid without a change of temperature", "vapour to liquid with a change of temperature"], "B",
  PH + "Thermodynamics, Heat & Kinetic Theory", 15,
  "Latent heat of vaporization is the heat absorbed by unit mass of a liquid at its boiling point to become vapour at the same temperature.\nAnswer: (b)", theme="Latent heat of vaporization")
Q(53, "Evaporation from the surface of a given liquid takes place more rapidly when",
  ["the temperature is high and the surface area of the liquid is large", "the temperature is low and the surface area of the liquid is large", "the temperature is low and the surface area of the liquid is small", "the temperature is high and the surface area of the liquid is small"], "A",
  PH + "Thermodynamics, Heat & Kinetic Theory", 15,
  "A higher temperature gives more molecules enough energy to escape, and a larger surface exposes more molecules, so both together speed up evaporation.\nAnswer: (a)", theme="Factors affecting evaporation")
Q(54, "Which of the following statements correctly explains/explain the existence of a positive force between two electric charges?\n\n1. Both the charges are positive.\n\n2. Both the charges are negative.\n\n3. Both the charges are oppositely charged." + CODE,
  ["1 only", "2 only", "1 and 2 only", "1, 2 and 3"], "C", PH + "Electricity & Electric Circuits", 30,
  "Step 1: A positive force means repulsion, which is the force between like charges.\nStep 2: Two positive charges or two negative charges repel; opposite charges attract (negative force).\nAnswer: (c)", pattern=S3, theme="Sign of the force between charges")
Q(55, "An electric wire of resistance 50 ohm is cut into five equal wires. These wires are then connected in parallel. What is the equivalent resistance of this combination?",
  ["2 ohm", "10 ohm", "0.5 ohm", "5 ohm"], "A", PH + "Electricity & Electric Circuits", 30,
  "Step 1: Each piece has resistance 50/5 = 10 ohm.\nStep 2: Five equal resistors in parallel give 10/5 = 2 ohm.\nAnswer: (a)", theme="Cut wire joined in parallel")
Q(56, "The electric field lines from an isolated positively charged conducting sphere are",
  ["tangential to surface the conducting", "at right angles to the conducting surface and towards the centre of the sphere", "at any angle to the conducting surface", "at right angles to the conducting surface and outwards from the centre of the sphere"], "D",
  PH + "Electricity & Electric Circuits", 25,
  "Field lines leave a positive charge and meet a conductor's surface at right angles, so they point radially outwards from the centre of the sphere.\nAnswer: (d)", theme="Field lines of a charged conducting sphere")
Q(57, "Which one of the following is not a solution?", ["Alloy", "Milk", "Air", "Sugar"], "D", CH + "Chemical Composition & Classification", 30,
  "Alloys and air are solid and gaseous solutions. Sugar is a pure compound that dissolves to form solutions; it is not itself a solution.\nAnswer: (d)", theme="Identifying a non-solution")
W(57, "Ambiguous: milk is a colloid, not a true solution, so two options (milk and sugar) are not solutions. The reprint key is (d) sugar.")
Q(58, "Refining of petroleum is carried out using which one of the following techniques?",
  ["Evaporation", "Fractional distillation", "Separating funnel", "Sublimation"], "B", CH + "Separation Techniques & Purification", 15,
  "Crude oil is separated into fractions with different boiling ranges by fractional distillation.\nAnswer: (b)", theme="Refining crude oil")
Q(59, "Which one of the following is a chemical change?",
  ["Dissolving sugar in water", "Melting of ice", "Crystallization", "Milk turning sour"], "D", CH + "Chemical Reactions, Stoichiometry & Energetics", 15,
  "Milk turns sour when bacteria convert lactose to lactic acid, forming a new substance. The other options are physical changes.\nAnswer: (d)", theme="Chemical versus physical change")
Q(60, "Which one of the following is the correct molecular formula of ammonium carbonate if the valency of ammonium ion is (+1) and carbonate anion is (−2)?",
  ["(NH₄)₂CO₃", "NH₄(CO₃)₂", "(NH₃)₂CO₃", "NH₄CO₃"], "A", CH + "Chemical Composition & Classification", 20,
  "Step 1: Cross the valencies: two NH₄⁺ (+1 each) balance one CO₃²⁻.\nStep 2: The formula is (NH₄)₂CO₃.\nAnswer: (a)", theme="Formula by the criss-cross method")
Q(61, "Which one of the following is a covalent compound?",
  ["Calcium oxide", "Sodium nitride", "Silicon carbide", "Zinc sulphide"], "C", CH + "Chemical Bonding & Molecular Structure", 30,
  "Calcium oxide and sodium nitride are ionic compounds of metals with non-metals. Silicon carbide is a network solid held by covalent bonds between two non-metals/metalloids.\nAnswer: (c)", theme="Covalent versus ionic compounds")
Q(62, "The mass number of argon is 40. Which one of the following statements is correct?",
  ["The number of protons in argon is 22.", "The number of neutrons in argon is 18.", "The number of electrons in argon is 18.", "The sum of numbers of protons and electrons in argon is 40."], "C",
  CH + "Atomic Structure, Isotopes & Periodicity", 25,
  "Step 1: Argon has atomic number 18, so 18 protons and 18 electrons.\nStep 2: Neutrons = 40 − 18 = 22, and protons plus electrons = 36.\nAnswer: (c)", theme="Subatomic particles in argon")
Q(63, "Which one of the following is the correct order of the valencies of elements Ne, Si, N and Mg?",
  ["Ne < Mg < N < Si", "Si < N < Mg < Ne", "Ne < N < Si < Mg", "Mg < Ne < N < Si"], "A", CH + "Atomic Structure, Isotopes & Periodicity", 30,
  "Step 1: Valencies are Ne 0, Mg 2, N 3 and Si 4.\nStep 2: Ascending order: Ne < Mg < N < Si.\nAnswer: (a)", pattern="Ordering/Sequence", theme="Ordering elements by valency")
Q(64, "The frequency of an alternating current is 3 Hz. It implies that",
  ["there are 6 cycles/s", "there are 3 cycles/s", "there are 2 cycles/s", "there is only 1 cycle/s"], "B", PH + "Electricity & Electric Circuits", 15,
  "A frequency of 3 Hz means 3 complete cycles every second.\nAnswer: (b)", theme="Meaning of the frequency of AC")
