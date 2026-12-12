from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part B General Knowledge, Q90-108 (publisher solved-paper reprint, English)
PH = "Science & Technology > Physics > "
CH = "Science & Technology > Chemistry > "
BI = "Science & Technology > Biology/Life Sciences > "
PG = "Geography > Physical Geography > "
IG = "Geography > Indian Geography > "
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
CODE = "\n\nSelect the correct answer using the code given below:"

CM = PH + "Classical Mechanics, Motion & Gravitation"
EL = PH + "Electricity & Electric Circuits"
FL = PH + "Fluid Mechanics & Properties of Fluids"
OC = CH + "Organic Chemistry & Carbon Compounds"
AL = "History > Ancient History > Literature, Science & Inscriptions"

Q(90, "Which one of the following statements is not correct?",
  ["Most carbon compounds are good conductors of electricity.", "Bonding in organic compounds is covalent.", "Graphite is used as a lubricant.", "Diamond is an allotrope of carbon."], "A", OC, 20,
  "Carbon compounds are held by covalent bonds and have no free ions or electrons, so most are poor conductors. Graphite is slippery and used as a lubricant; diamond is an allotrope of carbon.\nAnswer: (a)", theme="Properties of carbon compounds")
Q(91, "Which one of the following reactions is an example of decomposition reaction?",
  ["CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)", "2AgCl(s) → (sunlight) 2Ag(s) + Cl₂(g)", "CuO + H₂ → (heat) Cu + H₂O", "Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)"], "B",
  CH + "Chemical Reactions, Stoichiometry & Energetics", 20,
  "A decomposition reaction splits one compound into simpler substances. Silver chloride breaks into silver and chlorine in sunlight. The others are combustion, reduction and displacement.\nAnswer: (b)", theme="Identifying a decomposition reaction")
Q(92, "Which one of the following is the mechanism of action of oral contraceptive pills?",
  ["They kill the egg.", "They kill the sperm.", "They kill the zygote.", "They inhibit the release of egg."], "D", BI + "Human Anatomy & Systemic Physiology", 20,
  "Oral contraceptive pills contain hormones that suppress ovulation, so no egg is released.\nAnswer: (d)", theme="How oral contraceptives work")
Q(93, "Which one of the following plants has unisexual flowers?", ["Papaya", "Hibiscus", "Mustard", "Sunflower"], "A", BI + "Plant Anatomy, Transport & Physiology", 25,
  "Papaya bears separate male and female flowers (usually on separate plants). Hibiscus and mustard have bisexual flowers.\nAnswer: (a)", theme="Unisexual flowers")
Q(94, "A cell is unable to synthesize lipids. Which of its cell organelles might be defective?",
  ["Smooth endoplasmic reticulum", "Golgi bodies", "Lysosomes", "Mitochondria"], "A", BI + "Cytology & Cell Architecture", 20,
  "The smooth endoplasmic reticulum is the site of lipid and steroid synthesis.\nAnswer: (a)", theme="Lipid synthesis organelle")
Q(95, "All objects experience a buoyancy when they are immersed in a fluid. Buoyancy is", ["a downward force", "a downward pressure", "an upward force", "an upward pressure"], "C", FL, 15,
  "Buoyancy is the upward force exerted by a fluid on an immersed object.\nAnswer: (c)", theme="Nature of buoyancy")
Q(96, "According to Fleming's right-hand rule, if the forefinger indicates the direction of magnetic field and thumb shows the direction of motion of conductor, then the stretched middle finger will predict the direction of",
  ["force acting on the conductor", "electric field", "induced current", "current"], "C", PH + "Magnetism & Electromagnetism", 20,
  "In the right-hand rule for generators the middle finger gives the direction of the induced current.\nAnswer: (c)", theme="Fleming's right-hand rule")
Q(97, "Two resistors R₁ and R₂ arranged in parallel combination in an electrical closed circuit are made of the same material and of same thickness. If the length of R₂ is twice the length of R₁, then the total resistance R satisfies",
  ["3R = 2R₁", "3R = 2R₂", "2R = 3R₁", "2R = 3R₂"], "A", EL, 35,
  "Step 1: Same material and thickness, so resistance is proportional to length: R₂ = 2R₁.\nStep 2: R = R₁R₂ / (R₁ + R₂) = 2R₁² / 3R₁ = 2R₁/3, so 3R = 2R₁.\nAnswer: (a)", theme="Parallel resistors of different length")
Q(98, "What is the magnification produced by a concave lens of focal length 10 cm, when an image is formed at a distance of 5 cm from the lens?",
  ["2.0", "1.0", "0.5", "0.33"], "C", PH + "Geometrical & Physical Optics", 35,
  "Step 1: A concave lens has f = −10 cm and forms a virtual image at v = −5 cm.\nStep 2: 1/u = 1/v − 1/f = −1/5 + 1/10 = −1/10, so u = −10 cm.\nStep 3: m = v/u = 0.5.\nAnswer: (c)", theme="Magnification by a concave lens")
Q(99, "A wooden box of mass 2 kg and dimensions (30 cm × 15 cm × 10 cm) is placed on a table with sides 30 cm and 10 cm touching the tabletop. Which one of the following is the approximate pressure exerted on the table?",
  ["111.1 N/m²", "222.2 N/m²", "333.3 N/m²", "666.6 N/m²"], "D", FL, 30,
  "Step 1: Contact area = 0.30 m × 0.10 m = 0.03 m².\nStep 2: Force = mg = 2 × 10 = 20 N.\nStep 3: Pressure = 20 / 0.03 ≈ 666.6 N/m².\nAnswer: (d)", theme="Pressure exerted by a box")
Q(100, "Why are the tyres of aircrafts made of conducting rubber?\n\n1. So that the charge accumulated on the aircraft in flight, by rubbing the air, can easily be transferred to ground on landing.\n\n2. So that the charge accumulated due to the operation of various electronic equipments in the aircraft in flight can easily be transferred to ground on landing." + CODE,
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", EL, 35,
  "Step 1: Friction with air charges the aircraft; conducting tyres let that static charge leak to the ground on landing, so statement 1 is correct.\nStep 2: Onboard electronics do not accumulate a charge on the airframe in this way, so statement 2 is not the reason.\nAnswer: (a)", pattern=S2, theme="Conducting tyres of aircraft")
Q(101, "Arthashastra, the classical work of Indian political thought, focuses primarily on", ["economy", "culture", "statecraft", "monarchy"], "C", AL, 25,
  "Kautilya's Arthashastra is a treatise on statecraft: the art of governance, administration, law, diplomacy and war, with economic policy as one part.\nAnswer: (c)", theme="Focus of the Arthashastra")
F(101, "Publisher printed key reads (a) economy; DP key (c) statecraft (primary focus). Confirm against the official key.")
Q(102, "When did Charaka Samhita originate?", ["6th Century BCE", "3rd to 2nd Century BCE", "4th Century BCE", "5th Century BCE"], "B", AL, 35,
  "The Charaka Samhita, the classic text of Ayurveda, is generally dated to the 3rd to 2nd century BCE in its early form.\nAnswer: (b)", theme="Date of the Charaka Samhita")
Q(103, "Early Buddhist sculptors did not show Buddha in human form. Through which of the following symbols was Buddha's presence shown by the early sculptors?",
  ["Empty Seat and Stupa only", "Wheel and Tree only", "Wheel, Tree and Stupa only", "Empty Seat, Wheel, Tree and Stupa"], "D", "History > Art & Culture > Sculpture & Visual Arts", 25,
  "Early Buddhist art used aniconic symbols: the empty seat, the wheel (dharmachakra), the Bodhi tree and the stupa all stood for the Buddha.\nAnswer: (d)", theme="Aniconic symbols of the Buddha")
Q(104, "The Parliament of India is primarily based on the model of", ["German Parliament", "British Parliament", "American Congress", "French Parliament"], "B", "Polity > Constitutional Framework > Constitutional Structure", 10,
  "India adopted the Westminster model: a parliamentary system with a cabinet responsible to the lower house.\nAnswer: (b)", theme="Model of the Indian Parliament")
Q(105, "Who among the following had the shortest span in office as the Prime Minister of India?",
  ["Lal Bahadur Shastri", "Chaudhary Charan Singh", "Chandra Shekhar", "H. D. Deve Gowda"], "B", "Polity > Civic Institutions > Public & Political Institutions", 30,
  "Tenures: Charan Singh about 6 months (1979–80), Chandra Shekhar about 7 months (1990–91), Deve Gowda about 11 months (1996–97), Shastri about 19 months (1964–66).\nAnswer: (b)", theme="Prime Ministers with short tenures")
Q(106, "Which one of the following does not fall under the jurisdiction of the apex court of India?",
  ["Original Jurisdiction", "Appellate Jurisdiction", "Collegiate Jurisdiction", "Advisory Jurisdiction"], "C", "Polity > Legal & Constitutional System > Legal System & Law-Making", 25,
  "The Supreme Court has original, appellate, advisory, writ and review jurisdiction. 'Collegiate jurisdiction' is not one of them.\nAnswer: (c)", theme="Jurisdictions of the Supreme Court")
Q(107, "According to the Indian Meteorological Department, which of the following is/are the feature/features of cloudburst?\n\n1. Heavy precipitation in short period of time in a limited geographical area\n\n2. It occurs generally during monsoon period and triggers flash flood and landslides" + CODE,
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", PG + "Natural Hazards", 25,
  "A cloudburst is intense rain in a short time over a small area. In India it occurs mostly in the monsoon, and it triggers flash floods and landslides. Both statements are correct.\nAnswer: (c)", pattern=S2, theme="Features of a cloudburst")
Q(108, "In a group discussion on shape and size of the Earth, three students stated the following points:\n\n1. Student 1: The shape of the Earth is basically an oblate spheroid.\n\n2. Student 2: The polar diameter of the Earth is more than the equatorial diameter.\n\n3. Student 3: Bulge along the equatorial region is due to revolution of the Earth.\n\nWho among the above students is/are correct?",
  ["Student 1 only", "Student 1 and Student 2 only", "Student 2 and Student 3 only", "Student 1, Student 2 and Student 3"], "A", PG + "Earth Motions & Geographical Coordinates", 30,
  "Step 1: Student 1 is right: the Earth is an oblate spheroid.\nStep 2: Student 2 is wrong: the equatorial diameter is larger than the polar one.\nStep 3: Student 3 is wrong: the equatorial bulge comes from rotation, not revolution.\nAnswer: (a)", pattern=S3, theme="Shape of the Earth")
