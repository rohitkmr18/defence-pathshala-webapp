from qfmt import Q, P, F, W

# NDA I 2023 GAT, Set A (ASGT-F-ENG), Part B General Knowledge, Q51-150 (English pages 11-47, odd)
# Figure items are carried as text descriptions of the printed diagram.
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

Q(51, "Two identical spring balances S1 and S2 are connected one after the other and are held vertically as shown in the figure. A mass of 10 kg is hanging from S2. If the readings on S1 and S2 are W1 and W2 respectively, then:\n\n(Figure: S1 hangs from a fixed support; S2 hangs below S1; a 10 kg mass hangs below S2. W1 and W2 are the readings of S1 and S2.)",
  ["W1 = 5 kg and W2 = 10 kg", "W1 = 10 kg and W2 = 5 kg", "W1 = 5 kg and W2 = 5 kg", "W1 = 10 kg and W2 = 10 kg"], "D", PH + "Classical Mechanics, Motion & Gravitation", 30,
  "Step 1: The spring balances are light, so each one carries the full weight hanging below it.\nStep 2: S2 carries the 10 kg mass and S1 carries S2 plus the mass, so both read 10 kg.\nAnswer: (d)", theme="Spring balances in series")
Q(52, "A stone is thrown horizontally from the top of a 20 m high building with a speed of 12 m/s. It hits the ground at a distance R from the building. Taking g = 10 m/s² and neglecting air resistance will give:",
  ["R = 12 m", "R = 18 m", "R = 24 m", "R = 30 m"], "C", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "Step 1: Time of fall t = √(2h/g) = √(2 × 20/10) = 2 s.\nStep 2: R = 12 × 2 = 24 m.\nAnswer: (c)", theme="Horizontal projectile from a building")
Q(53, "A sphere of volume V is made of a material with lower density than water. While on Earth, it floats on water with its volume f1V (f1 < 1) submerged. On the other hand, on a spaceship accelerating with acceleration a < g (g is the acceleration due to gravity on Earth) in outer space, its submerged volume in water is f2V. Then:",
  ["f2 = f1", "f2 = (1 − a/g) f1", "f2 > f1", "f2 = (a/g) f1"], "A", PH + "Fluid Mechanics & Properties of Fluids", 40,
  "Step 1: In the accelerating frame the effective gravity is a for both the weight and the buoyant force.\nStep 2: Floating needs ρ_water × (submerged volume) × a = ρ_sphere × V × a, so the submerged fraction depends only on the density ratio and f2 = f1.\nAnswer: (a)", theme="Floating in an accelerating spaceship")
Q(54, "Two identical containers X and Y are connected at the bottom by a thin tube of negligible volume. The tube has a valve in it, as shown in the figure. Initially container X has a liquid filled up to height h in it and container Y is empty. When the valve is opened, both containers have equal amount of liquid in equilibrium. If the initial (before the valve is opened) potential energy of the liquid is P1 and the final potential energy is P2 then:\n\n(Figure: two identical upright containers X and Y joined at the bottom by a tube with a valve; X is filled to height h, Y is empty.)",
  ["P1 = P2", "P1 = 4P2", "P1 = 2P2", "P1 = 8P2"], "C", PH + "Fluid Mechanics & Properties of Fluids", 40,
  "Step 1: Initially the liquid of mass m has its centre at h/2, so P1 = mgh/2.\nStep 2: Finally each container holds m/2 up to height h/2, with centres at h/4, so P2 = 2 × (m/2) × g × h/4 = mgh/4.\nStep 3: P1 = 2P2.\nAnswer: (c)", theme="Potential energy of a liquid after levelling")
Q(55, "A particle is moving in a circle of radius R with a constant speed v. Its average acceleration over the time when it moves over half the circle is:",
  ["v²/R", "πv²/2R", "2v²/πR", "0"], "C", PH + "Classical Mechanics, Motion & Gravitation", 35,
  "Step 1: Over half a circle the velocity reverses, so |Δv| = 2v.\nStep 2: The time taken is πR/v, so the average acceleration is 2v/(πR/v) = 2v²/πR.\nAnswer: (c)", theme="Average acceleration over half a circle")
Q(56, "Two forces of 5.0 N each are acting on a point mass. If the angle between the forces is 60°, then the net force acting on the point mass has magnitude close to:",
  ["8.6 N", "4.3 N", "5.0 N", "6.7 N"], "A", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "Step 1: R = 2F cos(θ/2) = 2 × 5 × cos 30°.\nStep 2: R = 10 × 0.866 ≈ 8.7 N, closest to 8.6 N.\nAnswer: (a)", theme="Resultant of two equal forces")
Q(57, "Which one of the following is not an igneous rock?", ["Granite", "Slate", "Basalt", "Gabbro"], "B", PG + "Rocks & Minerals", 10,
  "Granite, basalt and gabbro are igneous rocks. Slate is a metamorphic rock formed from shale.\nAnswer: (b)", theme="Igneous versus metamorphic rock")
Q(58, "Which of the following statements is/are correct?\n\n1. Hypocenter is the point on the surface of the Earth, nearest to the focus.\n\n2. Velocity of earthquake waves is higher in denser materials.\n\n3. P waves move faster and are the first to arrive at the surface of the Earth.\n\nSelect the correct answer using the code given below:",
  ["1 and 2", "2 and 3", "1 and 3", "3 only"], "B", PG + "Earth Interior & Geotectonics", 35,
  "Step 1: Statement 1 is false: the point on the surface nearest to the focus is the epicentre; the hypocentre is the focus itself.\nStep 2: Statements 2 and 3 are true: seismic waves travel faster in denser, more rigid material, and P waves are the fastest and arrive first.\nAnswer: (b)", pattern=S3, theme="Earthquake terms and waves")
Q(59, "In terms of geological time scale, the quaternary period consists of two epochs. They are:",
  ["Pleistocene and Pliocene", "Holocene and Pleistocene", "Pleistocene and Miocene", "Holocene and Eocene"], "B", PG + "Earth Interior & Geotectonics", 15,
  "The Quaternary period has two epochs: the Pleistocene and the Holocene. Pliocene and Miocene belong to the Neogene, Eocene to the Palaeogene.\nAnswer: (b)", theme="Epochs of the Quaternary")
Q(60, "Which one of the following is the correct sequence of arrangement of the given planets in descending order of their density (in gm/cm³)?",
  ["Earth > Jupiter > Venus > Saturn", "Jupiter > Earth > Saturn > Venus", "Earth > Venus > Jupiter > Saturn", "Earth > Venus > Saturn > Jupiter"], "C", SP + "Theoretical Astronomy & Astrophysics", 30,
  "Mean densities: Earth about 5.51, Venus about 5.24, Jupiter about 1.33, Saturn about 0.69 g/cm³. The order is Earth > Venus > Jupiter > Saturn.\nAnswer: (c)", pattern=CHR if False else "Ordering/Sequence", theme="Planet densities")
Q(61, "Which one of the following is not a cold current?", ["Western Australian Current", "Eastern Australian Current", "Benguela Current", "Peru Current"], "B", PG + "Oceanography", 15,
  "The Eastern Australian Current is a warm current. The Western Australian, Benguela and Peru (Humboldt) currents are cold currents.\nAnswer: (b)", theme="Warm and cold ocean currents")
Q(62, "The process of Podsolization is predominantly found in:", ["Equatorial forest", "Monsoon forest", "Taiga forest", "Mediterranean forest"], "C", PG + "Soil Geography", 25,
  "Podsolization, leaching of iron and aluminium under acidic conditions, is typical of the cool, coniferous Taiga (boreal) forests.\nAnswer: (c)", theme="Podsolization")
Q(63, "Joint Military exercise 'Keen Sword 23' was conducted between:", ["India and Japan", "India and USA", "USA and Japan", "Japan and Taiwan"], "C", CA + "Defence & Security > Military Exercises", 20,
  "Keen Sword is a bilateral exercise between the Japan Self-Defense Forces and the US armed forces; Keen Sword 23 was held in November 2022.\nAnswer: (c)", theme="Keen Sword 23")
Q(64, "The Battle of Rezang La, an epic battle in hostile conditions, was fought by the Indian Army in:", ["1948", "1956", "1962", "1972"], "C", CA + "Defence & Security > Military Operations", 15,
  "Rezang La in Chushul, Ladakh, was fought by 13 Kumaon on 18 November 1962 during the India-China war.\nAnswer: (c)", theme="Battle of Rezang La")
Q(65, "Consider the following statements about 'Exercise Sea Vigil-22':\n\n1. Its aim is to assess India's preparedness in the domain of Maritime security and coastal defence.\n\n2. Naval forces of USA and Japan also took part in the exercise.\n\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", CA + "Defence & Security > Military Exercises", 35,
  "Step 1: Sea Vigil-22 was India's pan-India coastal defence exercise, assessing readiness in maritime security: statement 1 is correct.\nStep 2: It was a national exercise of Indian agencies; no foreign navies took part: statement 2 is incorrect.\nAnswer: (a)", pattern=S2, theme="Exercise Sea Vigil-22")
F(65, "Sea Vigil-22 was a domestic coastal-security exercise; confirm statement 2 against the official key")
Q(66, "Consider the following statements:\n\n1. England is the only country that won the ICC T20 World Cup twice.\n\n2. Virat Kohli is the only player to be adjudged as the Player of the Series in the ICC T20 World Cup twice.\n\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", CA + "Sports > Cricket", 35,
  "Step 1: Statement 1 is false: West Indies (2012, 2016) and England (2010, 2022) have each won twice.\nStep 2: Statement 2 is true: Kohli was Player of the Tournament in 2014 and 2016 (and again in 2022), the only player to be so more than once.\nAnswer: (b)", pattern=S2, theme="ICC T20 World Cup records")
Q(67, "Who among the following is not a recipient of Nobel Prize in Chemistry in 2022?", ["Carolyn R. Bertozzi", "Benjamin List", "Morten Meldal", "K. Barry Sharpless"], "B", CA + "Awards, Appointments & Personalities > International Awards", 20,
  "The 2022 Chemistry Nobel went to Bertozzi, Meldal and Sharpless for click chemistry. Benjamin List shared the 2021 prize.\nAnswer: (b)", theme="Nobel Prize in Chemistry 2022")
Q(68, "Consider the following statements regarding cell wall composition:\n\n1. Bacterial cell wall is made of peptidoglycan.\n\n2. Fungal cell wall is made of cellulose.\n\n3. Animals lack cell wall and have extracellular matrix made up of sugar and proteins.\n\nSelect the correct answer using the code given below:",
  ["2 only", "1 and 2 only", "1 and 3 only", "1, 2 and 3"], "C", BI + "Cytology & Cell Architecture", 30,
  "Step 1: Bacterial walls are peptidoglycan: statement 1 is true.\nStep 2: Fungal walls are mainly chitin, not cellulose: statement 2 is false.\nStep 3: Animal cells lack a wall and have an extracellular matrix of proteins and polysaccharides: statement 3 is true.\nAnswer: (c)", pattern=S3, theme="Cell wall composition")
Q(69, "Which one of the following structures is not present in a prokaryotic cell?", ["Cell wall", "Ribosomes", "Nucleus", "Plasma membrane"], "C", BI + "Cytology & Cell Architecture", 10,
  "Prokaryotes have no membrane-bound nucleus; their DNA lies in a nucleoid.\nAnswer: (c)", theme="Prokaryotic cell structures")
Q(70, "In a plant cell, which one of the following contains their own DNA?", ["Nucleus and Endoplasmic Reticulum", "Ribosome and Golgi apparatus", "Mitochondria and Chloroplast", "Chloroplast and Vacuoles"], "C", BI + "Cytology & Cell Architecture", 15,
  "Mitochondria and chloroplasts carry their own circular DNA and are semi-autonomous organelles.\nAnswer: (c)", theme="Organelles with their own DNA")
Q(71, "One advantage of sexual reproduction over asexual reproduction is that it helps species to survive over long evolutionary time. This is because sexual reproduction produces:",
  ["more offspring in each reproductive cycle.", "robust and healthy offspring.", "genetically similar offspring.", "more variation in offspring."], "D", BI + "Evolutionary Biology & Population Genetics", 15,
  "Sexual reproduction recombines genes from two parents and so creates variation, which helps populations adapt over long periods.\nAnswer: (d)", theme="Variation from sexual reproduction")
Q(72, "Which one of the following structures or components is not always present in living cells?", ["Cell wall", "Plasma membrane", "Cytoplasm", "Genetic material"], "A", BI + "Cytology & Cell Architecture", 10,
  "Animal cells have no cell wall; plasma membrane, cytoplasm and genetic material are present in all cells.\nAnswer: (a)", theme="Universal cell components")
Q(73, "Browning of the chopped apple can be minimized by:", ["using table sugar.", "preserving in a container.", "using lemon juice.", "using milk of magnesia."], "C", BI + "Biomolecules, Enzymes & Bioenergetics", 20,
  "Browning is enzymatic oxidation by polyphenol oxidase. Lemon juice lowers the pH and supplies vitamin C, which slows the reaction.\nAnswer: (c)", theme="Enzymatic browning")
Q(74, "Which of the hydrocarbons are arranged as per the increasing order of their boiling points?",
  ["Methane, Butane, Propane, Heptane", "Propane, Butane, Pentane, Octane", "Propane, Butane, Heptane, Methane", "Octane, Ethane, Methane, Propane"], "B", CH + "Organic Chemistry & Carbon Compounds", 30,
  "Boiling points rise with chain length: methane (−162 °C), ethane (−89 °C), propane (−42 °C), butane (about 0 °C), pentane (36 °C), heptane (98 °C), octane (126 °C). Propane < butane < pentane < octane fits.\nAnswer: (b)", theme="Boiling points of alkanes")
Q(75, "Which one of the following apparatus is used for separating benzene and water mixture?", ["Round bottom flask", "Conical flask", "Separating funnel", "Dean and Stark apparatus"], "C", CH + "Separation Techniques & Purification", 15,
  "Benzene and water are immiscible liquids of different densities, separated with a separating funnel.\nAnswer: (c)", theme="Separating immiscible liquids")
Q(76, "An iron nail dipped in copper sulphate solution turns brown. This is due to which one of the following types of reactions?", ["Addition reaction", "Decomposition reaction", "Substitution reaction", "Displacement reaction"], "D", CH + "Chemical Reactions, Stoichiometry & Energetics", 10,
  "Iron is more reactive than copper and displaces it from copper sulphate; the brown deposit is copper.\nAnswer: (d)", theme="Displacement reaction")
Q(77, "Among the following, which is not the correct method for keeping the curd?", ["Keeping in stainless steel vessel", "Keeping in copper vessel", "Keeping in plastic vessel", "Keeping in glass vessel"], "B", CH + "Acids, Bases, pH & Commercial Inorganic Salts", 20,
  "Curd is acidic (lactic acid) and reacts with copper, forming toxic copper salts, so a copper vessel is unsuitable.\nAnswer: (b)", theme="Acids and metal vessels")
Q(78, "Toothpaste prevents tooth decay by:", ["neutralizing the excess acidity.", "means of emulsification.", "the action of fluoride.", "making a coat of calcium over the teeth surface."], "C", CH + "Industrial, Materials & Applied Chemistry", 25,
  "Fluoride in toothpaste strengthens enamel by forming fluorapatite and makes it resistant to acid attack, which is what prevents decay.\nAnswer: (c)", theme="Action of toothpaste")
F(78, "Toothpaste is also mildly basic and neutralises acid; DP picks fluoride as the preventing action")

Q(79, "Freedom fighter Kanaklata Barua was martyred in:", ["Sepoy Mutiny", "Quit India Movement", "Non-Cooperation Movement", "Peasant Uprising of 1893 – 1894"], "B", MH + "Gandhian Movements", 15,
  "Kanaklata Barua of Assam was shot while leading a procession to hoist the tricolour at Gohpur police station on 20 September 1942, during the Quit India Movement.\nAnswer: (b)", theme="Kanaklata Barua")
Q(80, "Which one among the following statements about the Mansabdari system is correct?", ["All army troopers were allotted mansabs.", "Mansabs were usually assigned on the basis of ancestry.", "Position and salary of mansabdars were indicated by a numerical designation called zat.", "Mansabdars were never paid in cash."], "C", MD + "Mughal Empire", 25,
  "Under Akbar's mansabdari system, a mansabdar's rank and salary were fixed by his zat (personal rank), with sawar rank fixing his cavalry. Mansabs were not hereditary, and many mansabdars were paid in cash (naqd) as well as through jagirs.\nAnswer: (c)", theme="Mansabdari system")
Q(81, "Which Governor General of Bengal underwent impeachment proceedings in the British Parliament?", ["Robert Clive", "Henry Vansittart", "Warren Hastings", "Lord Cornwallis"], "C", MH + "European Expansion & Company Rule", 10,
  "Warren Hastings was impeached by the House of Commons in 1787 on the motion of Edmund Burke; the trial ended in acquittal in 1795.\nAnswer: (c)", theme="Impeachment of Warren Hastings")
Q(82, "Who among the following composed the 'Prayag Prashasti' of Samudragupta?", ["Harishena", "Chand Bardai", "Vishakhadatta", "Kalidasa"], "A", AH + "Literature, Science & Inscriptions", 15,
  "The Prayag Prashasti (Allahabad Pillar inscription) was composed by Harishena, court poet of Samudragupta.\nAnswer: (a)", theme="Prayag Prashasti")
Q(83, "Which one of the following kingdoms was founded by the two brothers Harihar and Bukka?", ["Bahmani", "Vijayanagara", "Malwa", "Maratha"], "B", MD + "Vijayanagara & Deccan", 10,
  "Harihara I and Bukka Raya founded the Vijayanagara empire in 1336.\nAnswer: (b)", theme="Founders of Vijayanagara")
Q(84, "At which one of the following places did the Danes establish their settlement in India?", ["Chinsura", "Karaikal", "Mahe", "Tranquebar"], "D", MH + "European Expansion & Company Rule", 15,
  "The Danes settled at Tranquebar (Tharangambadi) in 1620 and at Serampore. Chinsura was Dutch, Karaikal French and Mahe French.\nAnswer: (d)", theme="Danish settlements")
Q(85, "A rectangle ABCD is kept in front of a concave mirror of focal length f with its corners A and B being, respectively, at distances 2f and 3f from the mirror with AB along the principal axis as shown in the figure. It forms an image A'B'C'D' in front of the mirror. What is the ratio of B'C' to A'D'?\n\n(Figure: a concave mirror on the left; the rectangle ABCD lies with side AB on the principal axis, A at 2f and B at 3f from the mirror; DC is the upper side.)",
  ["1", "2", "1/2", "2/3"], "C", PH + "Geometrical & Physical Optics", 45,
  "Step 1: A is at 2f, so its image is at 2f with magnification −1: A'D' = AD.\nStep 2: B is at u = 3f: 1/v = 1/f − 1/(3f) gives v = 3f/2, and m = −v/u = −1/2: B'C' = BC/2.\nStep 3: AD = BC, so B'C' : A'D' = 1 : 2.\nAnswer: (c)", theme="Image of a rectangle in a concave mirror")
Q(86, "Shown in the figure are two plane mirrors XY and YZ (XY ⊥ YZ) joined at their edge. Also shown is a light ray falling on one of the mirrors and reflected back parallel to its original path as a result of this arrangement. The two mirrors are now rotated by an angle θ to their new position X'YZ', as shown. As a result the new reflected ray is at an angle α from the original reflected ray. Then:\n\n(Figure: two perpendicular mirrors XY and YZ meeting at Y; a ray reflects off both and returns antiparallel. The pair is then rotated about Y by θ to X'Y and Z'Y.)",
  ["α = 0", "α = θ", "α = 2θ", "α = 4θ"], "A", PH + "Geometrical & Physical Optics", 40,
  "Two mirrors at 90° form a corner reflector: after two reflections the ray is always antiparallel to the incident ray, whatever the orientation of the pair. Rotating both mirrors therefore leaves the emergent direction unchanged, so α = 0.\nAnswer: (a)", theme="Corner reflector rotated")
Q(87, "A railway wagon (open at the top) of mass M1 is moving with speed v1 along a straight track. As a result of rain, after some time it gets partially filled with water so that the mass of the wagon becomes M2 and speed becomes v2. Taking the rain to be falling vertically and water stationary inside the wagon, the relation between the two speeds v1 and v2 is:",
  ["v1 = v2", "½M1v1² < ½M2v2²", "M1v1 = M2v2", "M1v1 < M2v2"], "C", PH + "Classical Mechanics, Motion & Gravitation", 30,
  "Vertical rain adds no horizontal momentum, so horizontal momentum is conserved: M1v1 = M2v2, and since M2 > M1, v2 < v1.\nAnswer: (c)", theme="Wagon collecting rain")
Q(88, "Which one of the following statements is not true for a flute, a musical instrument?", ["Momentum of waves on the blowing jet determines the loudness of the produced note.", "Arrival time of the waves on the blowing jet determines the pitch of the produced note.", "Sound comes from a vibrating column of air inside the flute.", "Sound comes from a vibrating column of air inside as well as outside the flute."], "D", PH + "Waves, Acoustics & Electromagnetic Spectrum", 45,
  "In a flute the note comes from a vibrating air column inside the tube; the air outside is not the resonating column. So the statement that the vibrating column is both inside and outside is not true.\nAnswer: (d)", theme="Physics of a flute")
F(88, "Statements (a) and (b) are textbook-contested; DP treats (d) as the false one")
Q(89, "A positive charge is moving towards south in a space where magnetic field is pointing in the north direction. The moving charge will experience:", ["a deflecting force towards north direction.", "a deflecting force towards east direction.", "a deflecting force towards west direction.", "no deflecting force."], "D", PH + "Magnetism & Electromagnetism", 15,
  "The magnetic force is F = qv × B. The velocity (south) is antiparallel to B (north), so v × B = 0 and there is no force.\nAnswer: (d)", theme="Charge moving along a magnetic field")
Q(90, "Which one of the following is not a main greenhouse gas?", ["Water vapour", "Oxygen", "Carbon dioxide", "Methane"], "B", EV + "Environmental Pollution > Air Pollution", 10,
  "Water vapour, carbon dioxide and methane absorb infrared radiation; molecular oxygen does not.\nAnswer: (b)", theme="Greenhouse gases")
Q(91, "Which one of the following statements about X-rays is not true?", ["They have wavelengths of about 1 Å.", "These can be generated by bombarding a metal target by high energy electrons.", "Due to their wavelengths being shorter, these can be used for radar systems.", "These are also used for the treatment of certain forms of cancer."], "C", PH + "Waves, Acoustics & Electromagnetic Spectrum", 25,
  "X-rays have wavelengths near 1 Å, are produced by electrons striking a metal target, and are used in radiotherapy. Radar uses microwaves, not X-rays.\nAnswer: (c)", theme="Properties of X-rays")
Q(92, "Which one among the following is the northernmost geographical location?", ["New Delhi", "Kathmandu", "Thimphu", "Dhaka"], "A", PG + "Earth Motions & Geographical Coordinates", 20,
  "Latitudes: New Delhi about 28.6° N, Kathmandu about 27.7° N, Thimphu about 27.5° N, Dhaka about 23.8° N. New Delhi is the northernmost.\nAnswer: (a)", theme="Comparing latitudes of capitals")
Q(93, "Consider the following statements:\n\n1. Distance between the longitudes becomes zero on North Pole and South Pole.\n\n2. Distance between the longitudes is maximum on the Equator.\n\n3. Number of longitudes is more than number of latitudes.\n\nWhich of the statements given above is/are correct?", ["1 only", "2 only", "1 and 3 only", "1, 2 and 3"], "D", PG + "Earth Motions & Geographical Coordinates", 30,
  "Step 1: Meridians converge at the poles, so the distance between them is zero there and greatest at the Equator: statements 1 and 2 are true.\nStep 2: There are 360 meridians against 180 (or 181) parallels: statement 3 is true.\nAnswer: (d)", pattern=S3, theme="Longitudes and latitudes")
Q(94, "Which one among the following states is the leading producer of Manganese in India?", ["Madhya Pradesh", "Jharkhand", "Rajasthan", "Karnataka"], "A", IG + "Resources & Minerals", 30,
  "Among the options, Madhya Pradesh is the leading manganese-producing state (Balaghat and Chhindwara districts), ahead of Karnataka; Jharkhand and Rajasthan are minor producers.\nAnswer: (a)", theme="Manganese production")
F(94, "Leading producer varies by year (Odisha, Madhya Pradesh); confirm the official key")
Q(95, "Mica is mainly used in:", ["food and beverage industry.", "iron and steel industry.", "aluminium industry.", "electrical and electronic industries."], "D", IG + "Resources & Minerals", 10,
  "Mica's excellent insulating and heat-resisting properties make it vital in electrical and electronic industries.\nAnswer: (d)", theme="Uses of mica")
Q(96, "According to Koppen's climatic classifications, the Great Northern Plains of India have which one of the following climates?", ["Aw climate", "Cwg climate", "Amw climate", "Dfc climate"], "B", IG + "Indian Climate", 25,
  "The Northern Plains have a Cwg climate: a monsoon climate with dry winters and a hot summer, where the hottest month falls before the rains.\nAnswer: (b)", theme="Koppen classification of the Northern Plains")
Q(97, "Which of the following statements about Lachit Borphukan is/are correct?\n\n1. He was a General of the Ahom Force.\n\n2. He is known for his leadership in the Battle of Saraighat.\n\n3. Lachit Borphukan Gold Medal is given to the best cadet at the National Defence Academy.\n\nSelect the correct answer using the code given below:", ["1, 2 and 3", "2 and 3 only", "1 only", "2 only"], "A", MD + "Regional Kingdoms & States", 20,
  "Lachit Borphukan commanded the Ahom army and defeated the Mughals at the Battle of Saraighat (1671). The Lachit Borphukan Gold Medal is awarded to the best cadet passing out of the NDA. All three statements are correct.\nAnswer: (a)", pattern=S3, theme="Lachit Borphukan")

Q(98, "The 4th edition of joint military exercise 'DUSTLIK' between the Indian Army and the Uzbekistan Army was held in:", ["Ranikhet", "Gangtok", "Pithoragarh", "Leh"], "C", CA + "Defence & Security > Military Exercises", 25,
  "The 4th edition of Dustlik began on 20 February 2023 at the Foreign Training Node, Pithoragarh, Uttarakhand (the 2021 edition was at Ranikhet).\nAnswer: (c)", theme="Exercise Dustlik")
Q(99, "Which of the following is India's first privately developed rocket launched by ISRO recently?", ["Skyroot", "Prarambh", "Bazoomq", "Vikram-S"], "D", CA + "Science & Technology > Science Institutions & Programmes", 15,
  "Vikram-S, built by Skyroot Aerospace, was India's first privately developed rocket, launched from Sriharikota in November 2022 (mission 'Prarambh'). Skyroot is the company.\nAnswer: (d)", theme="Vikram-S")
Q(100, "Which one among the following villages was recently declared as India's first 24 × 7 solar-powered village?", ["Mawlynnong, Meghalaya", "Modhera, Gujarat", "Ziro village, Arunachal Pradesh", "Malana, Himachal Pradesh"], "B", CA + "Economy & Finance > Energy & Strategic Resources", 15,
  "Modhera in Mehsana, Gujarat (home of the Sun Temple) was declared India's first 24 × 7 solar-powered village in October 2022.\nAnswer: (b)", theme="Solar-powered village")
Q(101, "Tableaux of which one of the following States was adjudged the best in the Republic Day Parade, 2023?", ["Uttarakhand", "Punjab", "Gujarat", "Uttar Pradesh"], "A", CA + "Polity & Governance > Important Days & Government Themes", 15,
  "The judges' panel placed Uttarakhand (Manaskhand) first, Maharashtra second and Uttar Pradesh third. Gujarat won only the MyGov public poll.\nAnswer: (a)", theme="Republic Day 2023 tableaux")
Q(102, "Organisms capable of using CO2 as principal carbon source are called:", ["Autotrophs", "Heterotrophs", "Parasites", "Decomposers"], "A", BI + "Biomolecules, Enzymes & Bioenergetics", 10,
  "Autotrophs fix carbon dioxide into organic compounds; heterotrophs need ready-made organic carbon.\nAnswer: (a)", theme="Autotrophs")
Q(103, "When yeast cells are O2 starved, fermentation serves as the source of energy. This results in the production of:", ["ATP + CO2 + Ethanol", "ATP + O2 + Pyruvate", "ATP + CO2 + Lactic acid", "ATP + O2 + Acetaldehyde"], "A", BI + "Biomolecules, Enzymes & Bioenergetics", 20,
  "Yeast ferments pyruvate to ethanol and CO2 under anaerobic conditions, with a small gain of ATP. Lactic acid is the animal-muscle end product.\nAnswer: (a)", theme="Alcoholic fermentation")
Q(104, "During a laboratory experiment, a student immerses epidermal leaf peel in a hypertonic solution. After some time, the student examined the cells under a microscope and observed that:", ["the cells swelled.", "the cells were plasmolysed.", "the cells built up turgor pressure.", "the cells size was unaffected."], "B", BI + "Plant Anatomy, Transport & Physiology", 15,
  "In a hypertonic solution water leaves the cell by osmosis and the protoplast shrinks away from the wall: plasmolysis.\nAnswer: (b)", theme="Plasmolysis")
Q(105, "Which one of the following is not a characteristic feature of fungi?", ["Cell wall is made of chitin", "Filamentous mycelium is present", "Can carry out photosynthesis", "Asexual spores are produced"], "C", BI + "Biological Classification & Diversity", 10,
  "Fungi are heterotrophs with chitin walls, mycelium and spores; they have no chlorophyll and cannot photosynthesise.\nAnswer: (c)", theme="Features of fungi")
Q(106, "Which one of the following statements about bryophytes is not correct?", ["The plant body is a gametophyte.", "They are also called the amphibians of plant kingdom.", "The plant body is attached to the substratum by rhizoids.", "Specialized water-conducting tissues are present."], "D", BI + "Biological Classification & Diversity", 15,
  "Bryophytes lack xylem and phloem, so specialised water-conducting tissues are absent. The other three statements are true.\nAnswer: (d)", theme="Bryophytes")
Q(107, "What is the specific purpose of using potassium hydroxide during the saponification process?", ["To obtain soaps which are hard on the skin", "To obtain soaps which are soft on the skin", "To obtain natural fragrance", "To make the saponification very economical"], "B", CH + "Industrial, Materials & Applied Chemistry", 25,
  "Potassium soaps are softer than the harder sodium soaps made with NaOH, so KOH gives soaps that are soft on the skin.\nAnswer: (b)", theme="Saponification with KOH")
Q(108, "Which one of the following is the correct arrangement of metals in the decreasing order of their reactivity?", ["Iron, Sodium, Silver, Copper", "Silver, Copper, Iron, Sodium", "Sodium, Copper, Silver, Iron", "Sodium, Iron, Copper, Silver"], "D", CH + "Metals, Non-Metals & Metallurgy", 10,
  "In the reactivity series: Na > Fe > Cu > Ag.\nAnswer: (d)", pattern="Ordering/Sequence", theme="Reactivity series")
Q(109, "Which among the following statements is not correct with respect to allotropes of Carbon?", ["Graphite is a good conductor of electricity.", "Diamond is the hardest substance known.", "Fullerene is one of the allotropes of carbon.", "Next to diamond, graphite is the second hardest known substance."], "D", CH + "Organic Chemistry & Carbon Compounds", 15,
  "Graphite is soft and slippery, not the second hardest substance. The other statements are true.\nAnswer: (d)", theme="Allotropes of carbon")
Q(110, "Which among the following is the popular method for manufacture of ammonia?", ["Ostwald's process", "Haber-Bosch process", "Electric furnace process", "Electrolysis process"], "B", CH + "Industrial, Materials & Applied Chemistry", 10,
  "Ammonia is made industrially by the Haber-Bosch process (N2 + 3H2 ⇌ 2NH3). Ostwald's process makes nitric acid.\nAnswer: (b)", theme="Manufacture of ammonia")
Q(111, "For manufacturing of glass, which among the following is used as a source of silica?", ["Fine clay soil", "Wood powder", "Coconut shell", "Sand"], "D", CH + "Industrial, Materials & Applied Chemistry", 10,
  "Glass is made by fusing sand (silicon dioxide) with soda ash and limestone.\nAnswer: (d)", theme="Raw material for glass")
Q(112, "Which among the following is the correct arrangement of halogens in the increasing order of their oxidizing nature?", ["F, Cl, Br, I", "Cl, Br, F, I", "Br, I, Cl, F", "I, Br, Cl, F"], "D", CH + "Atomic Structure, Isotopes & Periodicity", 20,
  "Oxidising power falls down the group: F2 > Cl2 > Br2 > I2, so the increasing order is I, Br, Cl, F.\nAnswer: (d)", pattern="Ordering/Sequence", theme="Oxidising strength of halogens")
Q(113, "Copper sulphate crystals available in the market are blue coloured crystals. By careful heating, they turn to white colour. Which one of the following is responsible for the blue colour?", ["Oxygen", "Nitrogen", "Water", "Hydrogen"], "C", CH + "Chemical Composition & Classification", 10,
  "The blue colour is due to the five molecules of water of crystallisation in CuSO4·5H2O; on heating they are lost and the salt turns white.\nAnswer: (c)", theme="Water of crystallisation")
Q(114, "Equal volume of all gases, when measured at the same temperature and pressure, contain an equal number of particles. Who proposed the above law?", ["Charles", "Boyle", "Avogadro", "Lussac"], "C", CH + "States of Matter & Phase Behaviour", 10,
  "This is Avogadro's law (1811).\nAnswer: (c)", theme="Avogadro's law")
Q(115, "Airbags work on the principle of a chemical reaction triggered by the impact producing a gaseous product that causes a sudden volume change. Which one among the following chemical conversions is responsible for this?", ["Sodium azide into nitrogen gas", "Solid carbon dioxide into gaseous carbon dioxide", "Carbon dioxide into carbon monoxide", "Sudden conversion of gaseous carbon dioxide into carbon monoxide"], "A", CH + "Chemical Reactions, Stoichiometry & Energetics", 15,
  "On impact, sodium azide decomposes (2NaN3 → 2Na + 3N2) and the nitrogen gas inflates the bag.\nAnswer: (a)", theme="Airbag chemistry")
Q(116, "Which one among the following districts of Eastern India held a referendum in 1947 to decide whether or not to join Pakistan?", ["Sylhet", "Goalpara", "Cachar", "Jalpaiguri"], "A", MH + "Independence & Partition", 15,
  "Sylhet (Assam) held a referendum on 6-7 July 1947 and voted to join East Pakistan (except parts of Karimganj).\nAnswer: (a)", theme="Sylhet referendum")
Q(117, "Which one of the following statements about Rabatak inscription is not correct?", ["It throws important light on Kushana genealogy.", "It refers to Kanishka as 'a king of kings and a son of God'.", "The 23-line inscription is written in Gandhari language.", "It mentions names of States which were part of Kanishka's empire."], "C", AH + "Post-Mauryan Period", 40,
  "The Rabatak inscription (Afghanistan) is a 23-line inscription in the Bactrian language in Greek script, not in Gandhari. It names Kushana kings and cities of Kanishka's empire.\nAnswer: (c)", theme="Rabatak inscription")

Q(118, "Who among the following was the author of the famous Sanskrit work 'Mrichchhakatika'?", ["Kalidasa", "Bhasa", "Valmiki", "Shudraka"], "D", AH + "Literature, Science & Inscriptions", 15,
  "'Mrichchhakatika' (The Little Clay Cart) is a Sanskrit drama attributed to Shudraka.\nAnswer: (d)", theme="Mrichchhakatika")
Q(119, "Yashovarman was ruler of which one of the following kingdoms?", ["Kannauj", "Mewar", "Marwar", "Kalinga"], "A", AH + "South Indian Kingdoms" if False else MD + "Regional Kingdoms & States", 25,
  "Yashovarman ruled Kannauj in the early 8th century and was defeated by Lalitaditya Muktapida of Kashmir.\nAnswer: (a)", theme="Yashovarman of Kannauj")
Q(120, "Which one among the following rulers established Pataliputra as the capital of the Magadhan Empire?", ["Bimbisara", "Bindusara", "Ajatashatru", "Ashoka"], "C", AH + "Mahajanapadas & Magadha", 35,
  "Ajatashatru began fortifying Pataligrama (Pataliputra) to guard against the Vajjis; it was made the capital soon after by his successor Udayin. Of the options, Ajatashatru is the ruler credited with founding it.\nAnswer: (c)", theme="Founding of Pataliputra")
F(120, "Tradition credits Udayin with shifting the capital to Pataliputra; Ajatashatru is the nearest option")
Q(121, "Which one of the following astronomers proved that the Earth and other planets revolve around the Sun?", ["Copernicus", "Kepler", "Galileo", "Newton"], "A", SP + "Theoretical Astronomy & Astrophysics", 20,
  "Copernicus proposed the heliocentric model in which the Earth and the other planets revolve around the Sun.\nAnswer: (a)", theme="Heliocentric theory")
F(121, "Galileo's observations are often said to have proved it; DP follows the standard textbook credit to Copernicus")
Q(122, "Sand falls vertically on a conveyor belt at a rate of 0.1 kg/s. In order to keep the belt moving at a uniform speed of 2 m/s, the force required to be applied on the belt is:", ["0 N", "0.2 N", "1.0 N", "2.0 N"], "B", PH + "Classical Mechanics, Motion & Gravitation", 35,
  "The sand gains horizontal momentum, so F = v (dm/dt) = 2 × 0.1 = 0.2 N.\nAnswer: (b)", theme="Force on a conveyor belt")
Q(123, "The power required to lift a mass of 8.0 kg up a vertical distance of 4 m in 2 s is (taking acceleration due to gravity as 10 m/s²):", ["80 W", "160 W", "320 W", "640 W"], "B", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "Work = mgh = 8 × 10 × 4 = 320 J; power = 320 / 2 = 160 W.\nAnswer: (b)", theme="Power to lift a mass")
Q(124, "One block of 2.0 kg mass is placed on top of another block of 3.0 kg mass. The coefficient of static friction between the two blocks is 0.2. The bottom block is pulled with a horizontal force F such that both the blocks move together without slipping. Taking acceleration due to gravity as 10 m/s², the maximum value of the frictional force is:", ["50 N", "30 N", "4 N", "10 N"], "C", PH + "Classical Mechanics, Motion & Gravitation", 35,
  "The friction between the blocks is at most μ m g with m = 2.0 kg: 0.2 × 2.0 × 10 = 4 N.\nAnswer: (c)", theme="Maximum static friction between stacked blocks")
Q(125, "A mass is attached to a spring that hangs vertically. The extension produced in the spring is 6 cm on Earth. The acceleration due to gravity on the surface of the Moon is one-sixth of its value on the surface of the Earth. The extension of the spring on the Moon would be:", ["6 cm", "1 cm", "0 cm", "36 cm"], "B", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "Extension = mg/k, so it scales with g: 6 cm / 6 = 1 cm.\nAnswer: (b)", theme="Spring extension on the Moon")
Q(126, "Which one of the following is an example of Second Class Lever?", ["A pair of scissors", "A bottle opener", "A cricket bat", "A bow and arrow"], "B", PH + "Classical Mechanics, Motion & Gravitation", 20,
  "In a second class lever the load lies between the fulcrum and the effort; a bottle opener is the standard example. Scissors are first class and a cricket bat is third class.\nAnswer: (b)", theme="Second class lever")
Q(127, "In an electric circuit, a wire of resistance 10 Ω is used. If this wire is stretched to a length double of its original value, the current in the circuit would become:", ["half of its original value.", "double of its original value.", "one-fourth of its original value.", "four times of its original value."], "C", PH + "Electricity & Electric Circuits", 30,
  "Stretching to double the length (volume fixed) halves the area, so resistance becomes 4 times (40 Ω). At the same voltage the current falls to one-fourth.\nAnswer: (c)", theme="Stretched wire")
Q(128, "What is the total resistance in the following circuit element?\n\n(Figure: two resistors, each R, in parallel; this pair is in series with a third resistor R.)", ["R/2", "3R", "3R/2", "2R/3"], "C", PH + "Electricity & Electric Circuits", 20,
  "The parallel pair gives R/2; adding the series resistor R gives 3R/2.\nAnswer: (c)", theme="Series-parallel resistance")
Q(129, "Which of the following scheme(s) is/are included under Bharatmala Pariyojana?\n\n1. Develop the road connectivity to border areas\n\n2. Development of coastal roads\n\n3. Improvement in the efficiency of National Corridors\n\nSelect the correct answer using the code given below:", ["1 only", "3 only", "2 and 3 only", "1, 2 and 3"], "D", CA + "Economy & Finance > Infrastructure & Connectivity", 20,
  "Bharatmala Pariyojana covers economic corridors, inter-corridor and feeder routes, national corridor efficiency, border and international connectivity, coastal and port connectivity roads and expressways. All three are included.\nAnswer: (d)", pattern=S3, theme="Bharatmala Pariyojana")
Q(130, "Deendayal Port was earlier known as:", ["Paradip Port", "Tuticorin Port", "Kandla Port", "Visakhapatnam Port"], "C", CA + "Economy & Finance > Infrastructure & Connectivity", 15,
  "Kandla Port in Gujarat was renamed Deendayal Port in 2017.\nAnswer: (c)", theme="Deendayal Port")
Q(131, "The Counter Insurgency and Jungle Warfare School of Indian Army is situated at:", ["Dehradun", "Vairengte", "Gulmarg", "Mhow"], "B", CA + "Defence & Security > Defence Institutions & Agreements", 20,
  "The CIJW School is at Vairengte, Mizoram. Mhow houses the Infantry School.\nAnswer: (b)", theme="CIJW School")
Q(132, "In the soil-forming regime, which one of the following occurs in a region where evapotranspiration exceeds precipitation significantly?", ["Calcification", "Laterization", "Podsolization", "Gleization"], "A", PG + "Soil Geography", 25,
  "Where evapotranspiration exceeds precipitation, salts such as calcium carbonate accumulate in the soil: calcification (arid and semi-arid regions).\nAnswer: (a)", theme="Calcification")
Q(133, "Which one of the following is found in the innermost part of the Earth?", ["Conrad discontinuity", "Moho discontinuity", "Guttenberg discontinuity", "Lehmann discontinuity"], "D", PG + "Earth Interior & Geotectonics", 30,
  "The Lehmann discontinuity separates the outer and inner core, the deepest of the four. Conrad lies in the crust, Moho between crust and mantle, and Gutenberg between mantle and core.\nAnswer: (d)", theme="Earth's discontinuities")
Q(134, "Which of the following tree species is/are found on Himalayas?\n\n1. Oak\n\n2. Rhododendron\n\n3. Rosewood\n\nSelect the correct answer using the code given below:", ["1 only", "2 and 3", "1 and 3", "1 and 2"], "D", IG + "Indian Vegetation", 25,
  "Oak and rhododendron are typical montane Himalayan species. Rosewood is a tree of tropical forests of the peninsular and eastern regions.\nAnswer: (d)", pattern=S3, theme="Himalayan trees")
Q(135, "Which one of the following is the lowermost/innermost intrusive igneous rock?", ["Laccolith", "Batholith", "Lopolith", "Phacolith"], "B", PG + "Rocks & Minerals", 25,
  "A batholith is the deepest and largest intrusive body, forming the base of mountain ranges.\nAnswer: (b)", theme="Batholith")
Q(136, "If it is 12 noon in New Delhi, what will be the time in London, UK?", ["6:30 A.M.", "6:30 P.M.", "5:30 A.M.", "5:30 P.M."], "A", PG + "Earth Motions & Geographical Coordinates", 15,
  "IST is 5 h 30 min ahead of GMT, so 12:00 IST is 06:30 GMT.\nAnswer: (a)", theme="Time difference Delhi and London")
Q(137, "Which of the following positions of Sun, Earth and Moon is/are suitable for Spring Tide?\n\n1. SYZYGY Conjunction\n\n2. SYZYGY Opposition\n\n3. Quadrature\n\nSelect the correct answer using the code given below:", ["1 only", "2 only", "1 and 2", "1 and 3"], "C", PG + "Oceanography", 25,
  "Spring tides occur when the Sun, Earth and Moon are in a line (syzygy): at new moon (conjunction) and full moon (opposition). Quadrature gives neap tides.\nAnswer: (c)", pattern=S3, theme="Spring tides")

Q(138, "Which Renaissance artist painted 'The Last Supper'?", ["Michelangelo", "Donatello", "Botticelli", "Leonardo da Vinci"], "D", WH + "Global Intellectual & Cultural History", 10,
  "'The Last Supper' (c. 1495-98, Milan) is by Leonardo da Vinci.\nAnswer: (d)", theme="The Last Supper")
Q(139, "Which one of the following European explorer conquered Mexico?", ["Vasco da Gama", "Bartholomew Diaz", "Magellan", "Hernán Cortés"], "D", WH + "Global Intellectual & Cultural History", 10,
  "Hernán Cortés led the Spanish conquest of the Aztec empire in Mexico (1519-21).\nAnswer: (d)", theme="Conquest of Mexico")
Q(140, "Near which one of the following cities in India have large statues of Kushana rulers been discovered?", ["Karnal", "Ropar", "Hisar", "Mathura"], "D", AH + "Post-Mauryan Period", 20,
  "Large statues of Kushana rulers, including Kanishka, were found at Mat near Mathura.\nAnswer: (d)", theme="Kushana statues")
Q(141, "The Treaty of Yandabo was concluded as part of which one of the following wars?", ["First Anglo-Burmese War", "Second Anglo-Burmese War", "Anglo-Kuki War", "Anglo-Maratha War"], "A", MH + "European Expansion & Company Rule", 20,
  "The Treaty of Yandabo (1826) ended the First Anglo-Burmese War; Burma ceded Assam, Arakan and Tenasserim.\nAnswer: (a)", theme="Treaty of Yandabo")
Q(142, "Plan allocation in agriculture and irrigation as percentage of total plan outlay was highest in:", ["Seventh Five-Year Plan", "Third Five-Year Plan", "First Five-Year Plan", "Second Five-Year Plan"], "C", EC + "Development & Welfare > Economic Planning", 30,
  "The First Plan (1951-56), with its stress on agriculture and irrigation, gave the biggest share (about 31%) of outlay to those sectors; later plans shifted to industry.\nAnswer: (c)", theme="Plan outlay on agriculture")
Q(143, "The UN COP-27 Summit relates to:", ["Russia-Ukraine war", "Terrorism and counter-terrorism", "Climate change", "Interpol"], "C", CA + "Environment & Ecology > Climate Change", 10,
  "COP27 (Sharm El-Sheikh, November 2022) was the UN Climate Change Conference.\nAnswer: (c)", theme="COP-27")
Q(144, "Which one of the following tribes from India's North-East had the earliest known association with cultivation and production of tea?", ["Khasis", "Garos", "Singphos", "Jayantias"], "C", IG + "Agriculture & Crops", 25,
  "The Singpho tribe of Assam was the first to grow and drink tea; Robert Bruce found tea plants with them in 1823.\nAnswer: (c)", theme="Tribe linked with early tea cultivation")
Q(145, "By which one of the following amendments, was Article 51A, relating to the Fundamental Duties, inserted into the Constitution of India?", ["The Constitution (42nd Amendment) Act", "The Constitution (44th Amendment) Act", "The Constitution (85th Amendment) Act", "The Constitution (92nd Amendment) Act"], "A", PO + "Constitutional Framework > Constitutional Structure", 10,
  "The 42nd Amendment (1976) added Part IVA and Article 51A on Fundamental Duties.\nAnswer: (a)", theme="Fundamental Duties")
Q(146, "Which one of the following statements is true?", ["The force of gravity of the Earth on the Moon is greater than the force of gravity of the Moon on the Earth.", "The force of gravity of the Moon on the Earth is greater than the force of gravity of the Earth on the Moon.", "The force of gravity of the Earth on the Moon and of the Moon on the Earth are equal in magnitude and are in the same direction.", "The force of gravity of the Earth on the Moon and of the Moon on the Earth are equal in magnitude but are in opposite directions."], "D", PH + "Classical Mechanics, Motion & Gravitation", 15,
  "By Newton's third law the two gravitational forces form an action-reaction pair: equal in magnitude and opposite in direction.\nAnswer: (d)", theme="Earth-Moon gravitational forces")
Q(147, "An electric bulb is rated as 220 V and 80 W. When it is operated on 110 V, the power rating would be:", ["80 W", "60 W", "40 W", "20 W"], "D", PH + "Electricity & Electric Circuits", 20,
  "R = V²/P = 220²/80 = 605 Ω. At 110 V, P = 110²/605 = 20 W.\nAnswer: (d)", theme="Power of a bulb at reduced voltage")
Q(148, "In the dispersion of white light by a common glass prism, which one among the following is correct?", ["Red light deviates the most because red light has highest speed in prism", "Blue light deviates the most because blue light has highest speed in prism", "Red light deviates the most because red light has lowest speed in prism", "Blue light deviates the most because blue light has lowest speed in prism"], "D", PH + "Geometrical & Physical Optics", 25,
  "Blue light has the highest refractive index in glass, hence the lowest speed in it, and deviates the most. Red deviates the least.\nAnswer: (d)", theme="Dispersion by a prism")
Q(149, "Which one among the following is true for the speed of sound in a given medium?", ["Speed of sound remains same at all frequencies", "Speed of sound is faster at higher frequencies", "Speed of sound is slower at higher frequencies", "Speed of sound is slower at higher wavelengths"], "A", PH + "Waves, Acoustics & Electromagnetic Spectrum", 20,
  "In a given medium the speed of sound depends on the medium (v = fλ adjusts), not on frequency.\nAnswer: (a)", theme="Speed of sound and frequency")
Q(150, "Which one of the following telescopes contains only mirrors?", ["Galilean telescope", "Keplerian telescope", "Newtonian telescope", "Schmidt telescope"], "C", PH + "Geometrical & Physical Optics", 25,
  "The Newtonian is a pure reflector (primary mirror and a flat secondary). Galilean and Keplerian are refractors; the Schmidt is catadioptric with a corrector lens.\nAnswer: (c)", theme="Reflecting telescopes")
