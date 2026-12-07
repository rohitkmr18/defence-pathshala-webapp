from qfmt import Q, P, F, W

# NDA II 2023 GAT, Set A (DFTK-F-TAG), Part B General Knowledge, Q51-150 (English pages 11-43, odd)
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


def g(n, stem, opts, key, node, diff, expl, theme="", pattern="Single MCQ"):
    Q(n, stem, opts, key, node, diff, expl + "\nAnswer: (" + key.lower() + ")", pattern=pattern, theme=theme)


g(51, "The streaming of light beams coming from the Sun through trees is said to have suggested that light travels in straight line. The particles on the path of light beams are visible to us because",
  ["dust particles in the air reflect light into our eyes", "dust particles in the air scatter light into our eyes", "dust particles in the air refract light into our eyes", "dust particles in the air polarize light into our eyes"],
  "B", PH + "Geometrical & Physical Optics", 20, "Dust and water droplets scatter sunlight in all directions, so the beam becomes visible (Tyndall effect).", "Tyndall effect")
g(52, "The flash of lightning is seen before the thunderstorm is heard. It verifies that",
  ["sound travels much faster than light", "light travels much faster than sound", "light and sound both travel with same speed", "intensity of flash of lightning is very high during thunderstorm"],
  "B", PH + "Waves, Acoustics & Electromagnetic Spectrum", 10, "Light (about 3 × 10^8 m/s) is far faster than sound (about 340 m/s), so the flash reaches us first.", "Light faster than sound")
g(53, "The potential difference between the two end terminals of an electric heater is 220 V and the current through it is 0.5 A. What would be the current through the heater if the potential difference across the terminals of the heater is reduced to 120 V?",
  ["1.0 A", "0.5 A", "0.27 A", "0.7 A"], "C", PH + "Electricity & Electric Circuits", 20,
  "Step 1: R = V/I = 220/0.5 = 440 ohm.\nStep 2: New current = 120/440 ≈ 0.27 A.", "Ohm's law")
g(54, "The heating element in an electric iron is usually made of", ["Constantan", "Tungsten", "Nichrome", "Copper"], "C", PH + "Electricity & Electric Circuits", 10,
  "Nichrome has high resistivity and a high melting point and does not oxidise easily when red hot.", "Heating element")
g(55, "Sita, 1.5 m high, stands before a plane mirror fixed on a wall to view her full image. What should be the minimum height of the plane mirror so that Sita can view her image fully?",
  ["0.50 m", "0.35 m", "0.75 m", "0.25 m"], "C", PH + "Geometrical & Physical Optics", 15,
  "A plane mirror needs to be only half the height of the person to show the full image: 1.5/2 = 0.75 m.", "Minimum mirror height")
g(56, "Galvanization is a method of protecting iron from rusting by coating with a thin layer of", ["Gallium", "Aluminum", "Zinc", "Silver"], "C", CH + "Metals, Non-Metals & Metallurgy", 10,
  "Galvanization coats iron with a thin layer of zinc.", "Galvanization")
g(57, "Which one of the following alloys contains a non-metal as one of its constituents?", ["Brass", "Bronze", "Amalgam", "Steel"], "D", CH + "Metals, Non-Metals & Metallurgy", 15,
  "Steel is iron with a small amount of carbon, a non-metal. Brass (Cu, Zn), bronze (Cu, Sn) and amalgam (Hg with a metal) contain only metals.", "Alloy with a non-metal")
g(58, "Buckminster fullerene, which looks like a football, is an allotropic form of", ["Phosphorus", "Sulfur", "Carbon", "Tin"], "C", CH + "Chemical Composition & Classification", 10,
  "Fullerene (C60) is an allotrope of carbon.", "Fullerene")
g(59, "Which one of the following graphs correctly represents the current (I) - voltage (V) variation for a rectangular piece of a semiconductor wafer?\n\n(Figure: four I-V graphs with I on the vertical and V on the horizontal axis. (a) a straight line through the origin rising to the right; (b) a straight line through the origin falling to the right; (c) a curve that is flat near the origin and then rises steeply with V; (d) a curve that falls steeply and flattens with V.)",
  ["Straight line through the origin, current rising with voltage", "Straight line through the origin, current falling with voltage", "Curve that is flat near the origin and then rises steeply", "Curve that falls steeply and then flattens"],
  "A", PH + "Electricity & Electric Circuits", 30, "A rectangular piece of semiconductor with ohmic contacts obeys Ohm's law, so I is directly proportional to V: a straight line through the origin.", "I-V graph of a wafer")
g(60, "The green plants in a terrestrial ecosystem absorb sunlight that falls on their leaves and convert it into food energy. The percentage of solar radiation absorbed by all green plants for the process of photosynthesis is about",
  ["1%", "5%", "8%", "10%"], "A", BI + "Plant Anatomy, Transport & Physiology", 25,
  "Only about 1% of the sunlight falling on the leaves is converted into food energy by green plants.", "Solar energy captured")
g(61, "Consider the following reaction:\nFe2O3(s) + 2Al(s) -> 2Fe(s) + Al2O3(s)\nWhich of the following statements about the given reaction is NOT correct?",
  ["It is an example of displacement reaction", "It is highly endothermic reaction", "Fe2O3 acts as oxidizing agent", "This reaction is applicable to joining of railway tracks"],
  "B", CH + "Chemical Reactions, Stoichiometry & Energetics", 20,
  "This is the thermite reaction: aluminium displaces iron, Fe2O3 is the oxidising agent, and it is highly exothermic (the molten iron welds railway tracks). 'Highly endothermic' is wrong.", "Thermite reaction")
g(62, "Match List I with List II and select the correct answer using the code given below the Lists:\n\nList I (Chemical process): A. Electrolysis of water; B. Burning of coal; C. Iron nail immersed in copper sulphate solution; D. Addition of barium chloride solution to aluminium sulphate solution\nList II (Reaction): 1. Double displacement reaction; 2. Combination reaction; 3. Decomposition reaction; 4. Displacement reaction",
  ["A-3, B-4, C-2, D-1", "A-4, B-2, C-1, D-3", "A-3, B-2, C-4, D-1", "A-4, B-1, C-2, D-3"], "C", CH + "Chemical Reactions, Stoichiometry & Energetics", 25,
  "Electrolysis splits water, so it is decomposition (A-3). Coal burning with oxygen is combination (B-2). Iron displaces copper from copper sulphate (C-4). Barium chloride and aluminium sulphate exchange ions (D-1).", "Types of chemical reactions", MT)
g(63, "Which one of the following processes involves chemical reaction?", ["Evaporation of petrol", "Dissolution of salt in water", "Storing of oxygen gas under pressure in a gas cylinder", "Burning of magnesium ribbon in air"], "D",
  CH + "Chemical Reactions, Stoichiometry & Energetics", 10, "Burning magnesium forms magnesium oxide, a new substance. The others are physical changes.", "Chemical change")
g(64, "Which one of the following metals does NOT react with cold water to liberate hydrogen gas?", ["Potassium", "Iron", "Calcium", "Sodium"], "B", CH + "Metals, Non-Metals & Metallurgy", 10,
  "Potassium, sodium and calcium react with cold water; iron does not.", "Reactivity with cold water")
g(65, "Consider the following reaction: 2HgO (heat) -> 2Hg + O2\nThe respective state of HgO, Hg and O2 in the above reaction is",
  ["Liquid, solid, gas", "Solid, solid, gas", "Liquid, solid, liquid", "Solid, liquid, gas"], "D", CH + "States of Matter & Phase Behaviour", 15,
  "Mercuric oxide is a solid, mercury is a liquid metal at room temperature, and oxygen is a gas.", "States in HgO decomposition")
g(66, "The two important features of sexual reproduction in higher organisms that create genetic diversity in offspring are",
  ["Mitosis and fertilization", "Meiosis and fertilization", "Mitosis and binary fission", "Meiosis and conjugation"], "B", BI + "Genetics, Molecular Biology & Inheritance", 20,
  "Meiosis (with crossing over) and the random union of gametes at fertilization create variation.", "Genetic diversity")
g(67, "Eukaryotic cells are much more complex as compared to prokaryotes. Which one of the following structures is exclusively present in a eukaryotic cell?",
  ["Cell wall", "Plasma membrane", "Nucleic acid", "Mitochondria"], "D", BI + "Cytology & Cell Architecture", 15,
  "Cell wall, plasma membrane and nucleic acid occur in prokaryotes too; membrane-bound mitochondria occur only in eukaryotes.", "Eukaryote-only organelle")
g(68, "An important cause of tooth decay by the bacterium Streptococcus mutans is because of their ability to attach to teeth surface by producing slime layer from",
  ["Sugar", "Alcohol", "Saliva", "Teichoic acid"], "A", BI + "Biological Classification & Diversity", 30,
  "The bacterium converts sugar (sucrose) into sticky glucans that form the slime layer, letting it cling to the teeth.", "Streptococcus mutans")
g(69, "In angiosperms, pollen grain germinates to produce two male gametes. Which one of the following functions is carried out by these gametes?",
  ["Both the gametes fuse with a single egg cell", "Both the gametes fuse with two different egg cells", "One gamete fuses with the egg cell and the other one eventually degenerate", "One gamete fuses with the egg cell and the other one fuses with a diploid secondary nucleus"],
  "D", BI + "Plant Anatomy, Transport & Physiology", 20, "In double fertilization, one male gamete fuses with the egg and the other with the diploid secondary nucleus to form the endosperm.", "Double fertilization")
g(70, "In a sexually reproducing organism, which one of the following statements is appropriate both for the parent and offspring?",
  ["Chromosome number increases but DNA content remains constant", "Both chromosome number and DNA content remains constant", "Chromosome number decreases but DNA content remains constant", "Both chromosome number and DNA content decreases"],
  "B", BI + "Genetics, Molecular Biology & Inheritance", 25, "Meiosis halves the number in gametes and fertilization restores it, so parent and offspring have the same chromosome number and DNA content.", "Constancy across generations")
g(71, "Relationship between a flower and honey-bee will help the flower for/in", ["Faster development", "Pollination", "Quick germination of pollen", "Increase in size"], "B", BI + "Plant Anatomy, Transport & Physiology", 10,
  "Honey-bees carry pollen between flowers and bring about pollination.", "Bee and flower")
g(72, "Which one of the following was NOT a way in which kings in ancient India attempted to claim a higher status?",
  ["Identifying with a variety of deities", "Assuming pompous titles", "Imposing high taxes", "Conquests and annexation of territories"], "C", AH + "Post-Mauryan Period", 25,
  "Kings claimed status through identification with deities, grand titles and conquests. Imposing taxes was a means of revenue, not a claim to status.", "Kings claiming higher status")
g(73, "Which one of the following statements about the Bhakti movement is NOT correct?",
  ["The Bhakti movement avoided traditions that promoted diversity", "In northern India, the Bhakti movement revolved around the worship of Rama and Krishna", "The Bhakti movement relied on the devotion of God, both with and without attributes", "While Tulsidas represented the tradition of devotion with attributes, Sant Kabir followed the path of devotion without attributes"],
  "A", MD + "Bhakti & Sufi Traditions", 20, "Bhakti accommodated and drew on diverse traditions; it did not avoid them. The other statements are correct.", "Bhakti movement")
g(74, "The 'Reign of Terror' in revolutionary France referred to",
  ["Bands of revolutionaries moving around to terrorise people who did not participate in the revolution", "The royal forces punishing people who participated in the revolution", "Trial and beheading persons considered enemies of the republic by the revolutionary tribunal", "The general atmosphere of insecurity perceived by people after the beheading of the king"],
  "C", WH + "Global Intellectual & Cultural History", 15, "Under Robespierre the revolutionary tribunal tried and guillotined those regarded as enemies of the republic.", "Reign of Terror")
F(68, "'Sugar' and 'teichoic acid' are both defensible; DP keys sugar (sucrose is the substrate for the slime layer)")
F(60, "Textbook figure of about 1% is used; some sources give higher figures for the share of PAR")

g(75, "In which one of the following ways did the First World War Not impact Europe?",
  ["From a continent of creditors it turned into a continent of debtors", "Soldiers came to be placed higher in social status than civilians", "Popular support decreased for conservative dictatorship which had come into being recently", "National honour occupied centre stage in the public sphere"],
  "C", WH + "World Wars & Global Conflict", 30, "After the war popular support grew for the conservative dictatorships that had recently come into being; it did not decrease. The other three were real effects.", "Impact of the First World War")
g(76, "\"...the immediate ending of British rule in India is an urgent necessity...\" was a resolution of",
  ["Non Co-operation Movement", "Quit India Movement", "Individual Movement", "Civil Disobedience Movement"], "B", MH + "Gandhian Movements", 15,
  "The Congress Working Committee's Wardha resolution of July 1942, which led to the Quit India Movement, used these words.", "Quit India resolution")
g(77, "Which one among the following pairs of mine and mineral is NOT correctly matched?",
  ["Bailadila: Iron Ore", "Zawar: Zinc", "Ghatsila: Copper", "Kudremukh: Bauxite"], "D", IG + "Resources & Minerals", 20,
  "Kudremukh in Karnataka is known for iron ore, not bauxite. Bailadila (iron ore), Zawar (zinc) and Ghatsila (copper) are correct.", "Mines and minerals")
g(78, "Which one of the following is the usual unit of measurement for Air Pressure used in India?", ["Centimeter", "Millibar", "Milligram", "Milliliter"], "B", PG + "Climatology", 10,
  "Atmospheric pressure is measured in millibars.", "Unit of air pressure")
g(79, "Which one of the following is the oldest era in Geological History determining the age of various rock types?", ["Precambrian", "Mesozoic", "Cenozoic", "Paleozoic"], "A", PG + "Earth Interior & Geotectonics", 10,
  "The Precambrian is the earliest and longest division of geological time.", "Geological eras")
g(80, "A geographical grid has:\n1. Lines that run east to west around the globe to mark latitude\n2. Lines that run north to south from north pole to south pole indicate longitude\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", PG + "Earth Motions & Geographical Coordinates", 10,
  "Parallels run east-west and mark latitude; meridians run from pole to pole and mark longitude. Both statements are correct.", "Latitude and longitude", S2)
g(81, "In which one of the following layers of the atmosphere all weather phenomenon occur?", ["Mesosphere", "Troposphere", "Thermosphere", "Stratosphere"], "B", PG + "Climatology", 10,
  "Clouds, rain and storms occur in the troposphere, the lowest layer.", "Troposphere")
g(82, "In which one of the following states 'Roopkund' lake is located?", ["Kerala", "Manipur", "Himachal Pradesh", "Uttarakhand"], "D", IG + "Physiography of India", 15,
  "Roopkund, the 'skeleton lake', lies in the Chamoli district of Uttarakhand.", "Roopkund lake")
g(83, "Ram records the odometer readings of his car for the distance covered from 2000 km at the start of his journey and 2400 km at the end of the journey after 8 hours. What is the average speed of the car?",
  ["50 km/h", "60 km/h", "70 km/h", "80 km/h"], "A", PH + "Classical Mechanics, Motion & Gravitation", 10, "Distance = 2400 - 2000 = 400 km; average speed = 400/8 = 50 km/h.", "Average speed")
g(84, "Ms. Rani decides to convert her AC generator into a DC generator. Which one of the following she would need to use?",
  ["A split-ring type commutator", "Slip rings and brushes", "A stronger magnetic field", "A rectangular wire loop"], "A", PH + "Magnetism & Electromagnetism", 15,
  "A split-ring commutator reverses the connections every half turn, so the output current has one direction.", "AC to DC generator")
g(85, "Ramesh cannot see distinctly objects kept beyond 2 m. This defect can be corrected by using a lens of power",
  ["+0.5 D", "-0.5 D", "+0.2 D", "-0.2 D"], "B", PH + "Geometrical & Physical Optics", 20,
  "The defect is short-sightedness with far point 2 m. A concave lens of focal length 2 m is needed: P = -1/2 = -0.5 D.", "Myopia correction")
g(86, "Which of the following statements are correct about the electrical resistance and resistivity of a wire?\n1. Both quantities depend on the area of cross-section of the wire\n2. Both depend on the temperature\n3. Resistance of the wire is directly proportional to the resistivity of the wire\n4. Resistivity of the wire is directly proportional to the length of the wire\nSelect the correct answer using the code given below:",
  ["1 and 2", "1 and 3", "2 and 3", "2 and 4"], "C", PH + "Electricity & Electric Circuits", 25,
  "Resistivity is a property of the material and does not depend on the area or the length (statements 1 and 4 are wrong). Both depend on temperature and R = rho L/A is proportional to rho (statements 2 and 3 are correct).", "Resistance and resistivity", S4)
W(87, "Options (a) 'atmospheric pressure becomes equal to the vapour pressure' and (d) 'vapour pressure becomes equal to the air pressure' say the same thing, so two options are correct")
g(87, "A liquid is heated up to a certain temperature. Which one of the following would correspond to the boiling of the liquid?",
  ["When atmospheric pressure becomes equal to the vapour pressure", "When atmospheric pressure becomes less than vapour pressure", "When atmospheric pressure becomes higher than the vapour pressure", "When vapour pressure becomes equal to the air pressure"],
  "A", PH + "Thermodynamics, Heat & Kinetic Theory", 20, "A liquid boils when its vapour pressure equals the external (atmospheric) pressure.", "Boiling point")
g(88, "Which one of the following is NOT an example of organic compound?", ["Ammonium cyanate", "Marsh gas", "Urea", "Cane sugar"], "A", CH + "Organic Chemistry & Carbon Compounds", 20,
  "Ammonium cyanate is an inorganic salt (it converts to urea in Wohler's synthesis). Marsh gas (methane), urea and cane sugar are organic.", "Organic versus inorganic")
g(89, "Which one of the following acid is used by goldsmith for cleaning of gold and silver articles?", ["Sulphuric acid", "Nitric acid", "Hydrochloric acid", "Phosphoric acid"], "B",
  CH + "Acids, Bases, pH & Commercial Inorganic Salts", 25, "Goldsmiths clean and refine gold and silver ornaments with nitric acid, which dissolves silver and other impurities but not gold.", "Acid for cleaning jewellery")
g(90, "What is the action of litmus on ethanol?", ["Litmus is neutral towards ethanol", "Ethanol turns blue litmus to red; confirming acidic nature of ethanol", "Ethanol turns red litmus to blue; confirming basic nature of ethanol", "Ethanol decolorizes litmus through bleaching action"],
  "A", CH + "Organic Chemistry & Carbon Compounds", 15, "Ethanol is neutral and does not change the colour of litmus.", "Ethanol and litmus")
g(91, "Which one of the following metal is NOT an essential component in stainless steel?", ["Iron", "Nickel", "Chromium", "Tin"], "D", CH + "Metals, Non-Metals & Metallurgy", 15,
  "Stainless steel is iron with chromium and usually nickel; tin is not a component.", "Stainless steel")
g(92, "Match List I with List II and select the correct answer using the code given below the Lists:\n\nList I (Process): A. Separation of acetone and water from their mixture; B. Separation of water and kerosene oil from their mixture; C. Separation of cream from milk; D. Separation of pigments from plant extract\nList II (Separation method): 1. Chromatography; 2. Centrifugation; 3. Distillation; 4. Separating Funnel",
  ["A-3, B-2, C-4, D-1", "A-4, B-2, C-1, D-3", "A-3, B-4, C-2, D-1", "A-4, B-1, C-2, D-3"], "C", CH + "Separation Techniques & Purification", 20,
  "Acetone and water are miscible liquids with different boiling points, so distillation (A-3). Water and kerosene are immiscible, so a separating funnel (B-4). Cream is separated by centrifugation (C-2). Plant pigments are separated by chromatography (D-1).", "Separation methods", MT)
g(93, "Which one of the following is NOT a requirement for photosynthesis?", ["Chlorophyll", "CO2", "Water", "O2"], "D", BI + "Plant Anatomy, Transport & Physiology", 10,
  "Photosynthesis needs chlorophyll, carbon dioxide, water and light. Oxygen is a product.", "Requirements for photosynthesis")
g(94, "In flowering plants, DNA content of the parent plant gets halved during", ["Seed germination", "Fruit formation", "Flower bud formation", "Pollen formation"], "D", BI + "Genetics, Molecular Biology & Inheritance", 20,
  "Pollen grains are formed by meiosis, which halves the DNA content.", "Meiosis in pollen formation")
g(95, "Which one of the following is the correct sequence during sexual reproduction in Angiosperms?", ["Egg -> zygote -> embryo -> seed", "Embryo -> egg -> zygote -> seed", "Egg -> embryo -> zygote -> seed", "Egg -> seed -> zygote -> embryo"], "A", BI + "Plant Anatomy, Transport & Physiology", 15,
  "The egg is fertilised to form a zygote, which grows into an embryo, and the ovule with the embryo becomes the seed.", "Sequence of events")
g(96, "Which one of the following combinations of events represents the correct sequence during reproduction in flowering plants?",
  ["Ovule -> fruit; egg -> embryo; zygote -> seed; ovary -> egg", "Embryo -> egg; ovary -> fruit; ovule -> zygote; zygote -> seed", "Ovary -> fruit; zygote -> egg; embryo -> ovule; seed -> fruit", "Egg -> zygote; zygote -> embryo; ovule -> seed; ovary -> fruit"],
  "D", BI + "Plant Anatomy, Transport & Physiology", 20, "The egg becomes a zygote, the zygote an embryo, the ovule a seed and the ovary a fruit.", "Sequence of events")
g(97, "The book 'Nation First: The Golden Saga of 82 Years' is the history of which one of the following organizations?",
  ["Indo-Tibetan Border Police", "Border Security Force", "Central Reserve Police Force", "Central Industrial Security Force"], "C", CA + "Defence & Security > Defence Institutions & Agreements".replace("Current Affairs > ", ""), 30,
  "The CRPF was raised in 1939, so 82 years of its history takes the story to 2021.", "Book on a force")
g(98, "Consider the following statements regarding Sanchi and its archaeological findings:\n1. When Sanchi was discovered in 1818, three of its four gateways were still standing, the fourth was lying on the spot where it had fallen\n2. Animals depicted at Sanchi include elephants, horses, monkeys and cattle\nWhich of the statements given above is/are correct?",
  ["Only 1", "Only 2", "Both 1 and 2", "Neither 1 nor 2"], "C", AC + "Sculpture & Visual Arts", 20, "Both statements match the standard account of Sanchi in the NCERT history text.", "Sanchi stupa", S2)
g(99, "Which Five Year Plan of India focused on rapid industrialization based growth process?", ["First Five Year Plan", "Second Five Year Plan", "Fifth Five Year Plan", "Seventh Five Year Plan"], "B", EC + "Development & Welfare > Economic Planning".replace("Economy > ", ""), 10,
  "The Second Plan (the Mahalanobis model) stressed rapid heavy industrialisation.", "Second Five Year Plan")
g(100, "Chandimangala, a sixteenth century text, was composed by", ["Hema Saraswati", "Madhav Kandali", "Tukaram", "Mukundaram Chakrabarti"], "D", MD + "Literature, Architecture & Arts", 25,
  "Mukundaram Chakrabarti composed the Bengali Chandimangala in the sixteenth century.", "Chandimangala")
g(101, "Consider the following statements regarding the royal center in Vijayanagara Empire:\n1. The royal center was located in the south-western part of the settlement\n2. It included over 60 temples\n3. About 30 building complexes at the site have been identified as palaces\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "1, 2 and 3", "1 and 2 only"], "C", MD + "Vijayanagara & Deccan", 25, "All three statements are given in the standard textbook account of the royal centre at Vijayanagara.", "Royal centre of Vijayanagara", S3)
g(102, "Which one of the following statements is NOT correct?",
  ["Area wise Madhya Pradesh is the fourth largest state in India", "Hornbill festival is celebrated in Nagaland", "Gujarat state contribute 7.9 per cent share to the National GDP", "Telangana is situated in the Deccan plateau in the central stretch of Indian peninsula"],
  "A", IG + "Political Geography of India", 20, "Madhya Pradesh is the second largest state by area (after Rajasthan), not the fourth.", "Facts about states")
F(89, "Both nitric acid and aqua regia are cited for cleaning gold; nitric acid is the only listed acid that fits")
F(97, "Key taken from the 1939 raising of the CRPF; check the book details against the official key")

g(103, "Which one of the following soils is ideal for growing cotton?", ["Regur soil", "Laterite soil", "Desert soil", "Mountainous soil"], "A", IG + "Indian Soils", 10,
  "Regur (black) soil retains moisture and suits cotton.", "Soil for cotton")
g(104, "Where is Central Institute of Buddhist Studies situated?", ["Leh", "Kullu", "Almora", "Gangtok"], "A", CA + "Culture & Heritage > Heritage".replace("Current Affairs > ", ""), 20,
  "The Central Institute of Buddhist Studies is at Choglamsar, Leh.", "Buddhist institute")
g(105, "Consider the following statements about physical features of India:\n1. The southern point of the Peninsular Plateau is formed by the Nilgiri Hills where the Eastern and the Western Ghats meet\n2. The Cardamom Hills may be regarded as a continuation of Eastern Ghats\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", IG + "Physiography of India", 25,
  "The Eastern and Western Ghats meet in the Nilgiris (statement 1 is correct). The Cardamom Hills are a southern extension of the Western Ghats, not the Eastern Ghats (statement 2 is wrong).", "Nilgiris and Cardamom Hills", S2)
g(106, "Which one of the following is the narrow belt parallel to the Shiwalik foothills where streams and rivers coming from the mountains deposit heavy materials of rocks and boulders?",
  ["Tarai", "Bhangar", "Bhabar", "Khadar"], "C", IG + "Physiography of India", 15, "Bhabar is the pebble-rich belt along the foot of the Shiwaliks where streams drop their coarse load.", "Bhabar belt")
g(107, "Which of the following statements about Suez Canal is/are correct?\n1. Suez is a man-made navigation canal\n2. Suez links Mediterranean Sea and the Red Sea\n3. The economic significance of Suez Canal is less than that of Panama Canal\nSelect the correct answer using the code given below:",
  ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], "B", WG + "World Rivers, Seas & Waterways", 20,
  "Suez is a man-made canal joining the Mediterranean and the Red Sea. It carries far more trade than the Panama Canal, so statement 3 is wrong.", "Suez Canal", S3)
g(108, "An iron nail sinks in water whereas an iron ship floats. Which of the following statements is correct in this regard?\n1. Average density of ship is greater than that of the water\n2. Average density of iron nail is greater than that of water\n3. Average density of the ship is less than that of the water\n4. Average density of the ship is equal to that of the water\nSelect the correct answer using the code given below:",
  ["1 and 2", "2 and 3", "2 and 4", "1 and 4"], "B", PH + "Fluid Mechanics & Properties of Fluids", 20,
  "The nail is denser than water so it sinks. The hollow ship's average density is less than water, so it floats.", "Why a ship floats", S4)
g(109, "Which one of the following arrangement of resistors offers minimum effective resistance between points X and Y?\n\n(Figure: (a) three 3-ohm resistors connected in parallel between X and Y; (b) two 3-ohm resistors connected in parallel between X and Y; (c) two 1-ohm resistors in series; (d) three 1-ohm resistors in series.)",
  ["Three 3 ohm resistors in parallel", "Two 3 ohm resistors in parallel", "Two 1 ohm resistors in series", "Three 1 ohm resistors in series"], "A", PH + "Electricity & Electric Circuits", 20,
  "Step 1: (a) 3/3 = 1 ohm; (b) 3/2 = 1.5 ohm; (c) 2 ohm; (d) 3 ohm.\nStep 2: The minimum is 1 ohm, in (a).", "Effective resistance")
g(110, "What will happen if a collection of positive and negative charges are passed at a high speed through a magnetic field which is perpendicular to the direction of motion of the charges? (Assume that both kind of charges are NOT going to recombine)",
  ["Both kind of charges will stop moving", "Positive charges and negative charges will separate out", "Positive charges will stop but negative charges will continue moving uninterrupted", "Both kind of charges will keep moving uninterrupted"],
  "B", PH + "Magnetism & Electromagnetism", 25, "The magnetic force qv x B acts in opposite directions on opposite charges, so the two kinds are deflected apart.", "Charges in a magnetic field")
g(111, "The motion of a particle of mass m is described by the relation, y = ut - (1/2)gt^2, where u is the initial velocity of the particle. The force acting on the particle is",
  ["F = m(du/dt)", "F = mg", "F = m(dy/dt)", "F = -mg"], "D", PH + "Classical Mechanics, Motion & Gravitation", 25,
  "Step 1: v = dy/dt = u - gt, so a = dv/dt = -g.\nStep 2: F = ma = -mg.", "Force from the equation of motion")
g(112, "A block of wood (dimensions: 40 cm x 20 cm x 10 cm) is kept on a tabletop in three different positions: (a) with its side of dimensions 20 cm x 10 cm; (b) with its side of dimensions 10 cm x 40 cm; and (c) with its side of dimensions 40 cm x 20 cm. The pressure exerted by the wooden block on the tabletop in these positions is represented by PA, PB and PC, respectively. The pressure follows the trend",
  ["PA > PB > PC", "PA < PB < PC", "PA = PB = PC", "PA < PB = PC"], "A", PH + "Fluid Mechanics & Properties of Fluids", 20,
  "Pressure = weight/area. The contact areas are 200, 400 and 800 sq cm for A, B and C, so the pressure is largest for A and smallest for C.", "Pressure and contact area")
g(113, "Which one of the following metals can be extracted using carbon as reducing agent?", ["Zinc", "Silver", "Gold", "Aluminum"], "A", CH + "Metals, Non-Metals & Metallurgy", 15,
  "Zinc oxide is reduced by carbon. Silver and gold occur native or need no reduction, and aluminium is too reactive and is extracted by electrolysis.", "Carbon reduction")
g(114, "Which among the following is NOT true with respect to colloidal solution?",
  ["Particles are uniformly distributed throughout the solution", "Colloidal solution is homogeneous in nature", "They show Tyndal effect", "They do not settle down when kept undisturbed"],
  "B", CH + "Chemical Composition & Classification", 15, "A colloid is heterogeneous: the particles are dispersed but are not truly dissolved. The other statements are true.", "Colloids")
g(115, "Kerosene and petrol mixture can be best separated by", ["Sublimation", "Separating funnel", "Fractional distillation", "Compressing and cooling"], "C", CH + "Separation Techniques & Purification", 15,
  "Kerosene and petrol are miscible liquids with different boiling points, so fractional distillation is used.", "Separating petrol and kerosene")
g(116, "As proposed by Dalton, which of the following symbol represents phosphorus?\n\n(Figure: (a) a circle with the letter P inside; (b) a circle with the letter L inside; (c) a circle divided by a cross into four parts; (d) a circle divided by three lines from the centre into three parts.)",
  ["A circle with the letter P inside", "A circle with the letter L inside", "A circle divided into four parts by a cross", "A circle divided into three parts by three lines from the centre"],
  "A", CH + "Atomic Structure, Isotopes & Periodicity", 25, "In Dalton's symbols, the circle with P inside stood for phosphorus.", "Dalton's symbols")
g(117, "Which among the following statements with respect to carbon is/are correct?\n1. Carbon forms the basis for all living organisms and many things we use\n2. Carbon shows tetra-valency and the property of catenation\n3. Carbon forms covalent bonds with itself and other elements\n4. Carbon forms compounds containing triple and tetra bonds between carbon atoms\nSelect the correct answer using the code given below:",
  ["1 only", "1 and 2 only", "1, 2 and 3", "2 and 4"], "C", CH + "Organic Chemistry & Carbon Compounds", 20,
  "Statements 1 to 3 are correct. Carbon forms single, double and triple bonds between carbon atoms but no 'tetra' bond, so statement 4 is wrong.", "Properties of carbon", S4)
g(118, "Consider the following statements:\n1. Terracotta models of the plough have been found at sites in Cholistan and at Banawali (Haryana)\n2. There is evidence of a ploughed field at Kalibangan associated with the mature phase of the Harappan civilization\n3. The ploughed field at Kalibangan had two sets of furrows crossing at right angles to each other suggesting two different crops were grown together in it\nWhich of the statements given above are correct?",
  ["1, 2 and 3", "2 and 3 only", "1 and 3 only", "None of the above"], "C", AH + "Indus Valley Civilization", 30,
  "The ploughed field at Kalibangan belongs to the early (pre-mature) Harappan phase, so statement 2 is wrong. Statements 1 and 3 are correct.", "Harappan agriculture", S3)
g(119, "Which of the following statements about the technological innovations during the Industrial Revolutions are correct?\n1. Mule was the nickname for a machine invented in 1779, that allowed the spinning of strong and fine yarn\n2. Water Frame, invented in 1769 by Richard Arkwright, made it possible to weave pure cotton clothes\n3. Power loom, invented by Edmund Cartwright in 1787, could be used to weave any kind of materials\nSelect the correct answer using the code given below:",
  ["1 and 2 only", "1, 2 and 3", "2 and 3 only", "3 only"], "B", WH + "Industrial Revolution", 30,
  "All three statements follow the standard textbook account of Crompton's mule (1779), Arkwright's water frame (1769) and Cartwright's power loom (1787).", "Industrial Revolution inventions", S3)
g(120, "Who among the following is known as the architect of Indian planning?", ["V.K.R.V. Rao", "Sukhamoy Chakravarty", "P.C. Mahalanobis", "John Mathai"], "C", EC + "Development & Welfare > Economic Planning".replace("Economy > ", ""), 15,
  "P.C. Mahalanobis, who shaped the Second Plan, is known as the architect of Indian planning.", "Architect of Indian planning")
g(121, "Which one of the following Ashokan Minor Rock Edicts, contains the personal name of the king - Ashoka?", ["Maski", "Bahapur", "Bairat", "Sahasram"], "A", AH + "Literature, Science & Inscriptions", 25,
  "The Maski edict in Karnataka names the king 'Devanampiya Asoka'.", "Maski edict")
g(122, "Arrange the following in correct chronological order:\n1. Charak Samhita\n2. Bharat's Natyashastra\n3. Sangam Literature\n4. Ashtadhyayi\nSelect the correct answer using the code given below:",
  ["1 - 3 - 4 - 2", "2 - 4 - 1 - 3", "4 - 3 - 1 - 2", "3 - 1 - 2 - 4"], "C", AH + "Literature, Science & Inscriptions", 35,
  "Panini's Ashtadhyayi (about the 4th century BCE) comes first, then Sangam literature (about 300 BCE to 300 CE), then the Charak Samhita (about the 1st-2nd century CE) and the Natyashastra (about the 2nd century CE).", "Order of ancient texts", CHR)
g(123, "Which one of the following is NOT an example of Fold Mountain?", ["Mt. Fuji", "Alps", "Andes", "Rockies"], "A", PG + "Earth Interior & Geotectonics", 10,
  "Mt. Fuji is a volcanic mountain. The Alps, Andes and Rockies are fold mountains.", "Fold mountains")
F(105, "Cardamom Hills are treated as part of the Western Ghats; DP keys statement 2 as wrong")
F(118, "Kalibangan field is usually dated to the early Harappan phase; DP treats statement 2 as wrong")
F(119, "Statement 2 says 'weave'; Arkwright's water frame spun cotton yarn. DP keys all three correct as the textbook sentence")
F(122, "Dating of the Natyashastra and Charak Samhita is approximate; DP keys 4-3-1-2")

g(124, "Which one of the following is an organic soil?", ["Aridisols", "Histosols", "Oxisols", "Vertisols"], "B", PG + "Soil Geography", 20,
  "Histosols are soils rich in organic matter (peat and muck).", "Soil orders")
g(125, "The North-south and East-west Road Corridors of India cross each other at which of the following cities?", ["Bhopal", "Itarsi", "Gwalior", "Jhansi"], "D", IG + "Transport & Connectivity", 20,
  "The North-South (Srinagar-Kanyakumari) and East-West (Silchar-Porbandar) corridors intersect at Jhansi.", "Corridor intersection")
g(126, "Which one of the following climatic regions of the world have a typical characteristic of seasonal reversal of wind?", ["British type Climate", "Mediterranean Climate", "China type Climate", "Monsoon Climate"], "D", PG + "Climatology", 10,
  "The monsoon climate is defined by a seasonal reversal of wind direction.", "Seasonal wind reversal")
g(127, "Which one of the following statement is NOT correct?",
  ["Bokaro steel plant is located in Damodar river basin", "Jamshedpur steel plant is located on the confluence of Damodar and Barakar", "Salem steel plant is located on the bank of Kaveri River", "Bhilai steel plant obtains water from Tandula reservoir"],
  "B", EG + "Industrial Geography", 30, "Jamshedpur lies at the confluence of the Subarnarekha and the Kharkai, not the Damodar and Barakar.", "Steel plant locations")
g(128, "How many of the following pairs of specialized agriculture and its products are correctly matched?\n1. Apiculture: Honey\n2. Sericulture: Silk\n3. Silviculture: Forestry\n4. Viticulture: Grapes\nSelect the correct answer using the code given below:",
  ["4", "3", "2", "1"], "A", EG + "Resource Geography", 15,
  "Apiculture is bee-keeping for honey, sericulture is silkworm rearing for silk, silviculture is the growing of trees for forestry, and viticulture is grape growing. All four pairs are correct.", "Specialised agriculture", SC)
g(129, "Which one of the following crops is generally benefited by the rain caused by western disturbances in India?", ["Rice", "Wheat", "Bajra", "Cotton"], "B", IG + "Agriculture & Crops", 10,
  "Winter rain from western disturbances helps the rabi wheat crop in north India.", "Western disturbances and wheat")
g(130, "Which one of the following pairs of city and industry is NOT correctly matched?",
  ["Saharanpur: Paper industry", "Chanderi: Cotton textile industry", "Bhadohi: Carpet industry", "Raniganj: Iron and steel industry"], "D", EG + "Industrial Geography", 25,
  "Raniganj is known for coal mining. Saharanpur (paper), Chanderi (cotton and silk textiles) and Bhadohi (carpets) are correct.", "City and industry")
g(131, "Which one of the following graphs represents the equation of motion v = u + at; where all quantities are non-zero and symbols carry their usual meanings?\n\n(Figure: four graphs of distance (m) against time (s). (a) a straight line through the origin rising; (b) a straight line rising from a positive intercept on the distance axis; (c) a straight line falling from a positive intercept; (d) a curve rising from a positive intercept and getting steeper with time.)",
  ["Straight line through the origin, rising", "Straight line rising from a positive intercept", "Straight line falling from a positive intercept", "Curve rising from a positive intercept and getting steeper"],
  "D", PH + "Classical Mechanics, Motion & Gravitation", 35,
  "With u and a both non-zero, the speed changes steadily with time, so the distance-time graph is a curve (a parabola) whose slope increases. A straight line would mean constant speed.", "Graph of uniformly accelerated motion")
g(132, "Which one of the following statements is true for sound waves propagating in air?",
  ["Sound is an electromagnetic wave and transverse in nature", "Sound is a mechanical wave and longitudinal in nature", "Sound is a mechanical wave and transverse in nature", "Sound is an electromagnetic wave and longitudinal in nature"],
  "B", PH + "Waves, Acoustics & Electromagnetic Spectrum", 10, "Sound needs a medium and travels in air as compressions and rarefactions, so it is a longitudinal mechanical wave.", "Nature of sound")
W(133, "Source defect: an elastic collision in which the 100 g sphere stops and the 50 g sphere starts from rest cannot happen. Momentum gives 40 m/s but kinetic energy then doubles, so the 'elastic' condition fails")
g(133, "A 100 g sphere is moving at a speed of 20 m/s and collides with another sphere of mass 50 g. If the second sphere was at rest prior to the collision and the first sphere comes at rest immediately after the collision, considering the collision to be elastic, the speed of the second sphere would be",
  ["10 m/s", "20 m/s", "30 m/s", "40 m/s"], "D", PH + "Classical Mechanics, Motion & Gravitation", 30,
  "Step 1: Momentum conservation: 0.1 x 20 = 0.05 x v, so v = 40 m/s.\nStep 2: The kinetic energy would rise from 20 J to 40 J, so the stated conditions cannot all hold.", "Collision of two spheres")
g(134, "Which one of the following optical phenomena supports that the light is a transverse wave?", ["Refraction", "Diffraction", "Interference", "Polarization"], "D", PH + "Geometrical & Physical Optics", 10,
  "Only transverse waves can be polarised, so polarisation shows that light is transverse.", "Polarization")
W(135, "Source defect: stainless steel may or may not be attracted by a magnet depending on its grade (ferritic and martensitic grades are magnetic, austenitic grades largely are not), so neither '1' nor 'None' is certain")
g(135, "How many of the following materials can be attracted by a magnet?\n1. Plastic\n2. Carbon\n3. Aluminium\n4. Stainless Steel\nSelect the correct answer using the code given below:",
  ["1", "2", "3", "None"], "D", PH + "Magnetism & Electromagnetism", 25,
  "Plastic, carbon and aluminium are not attracted by a magnet. Stainless steel depends on its grade, so the item is held back.", "Magnetic materials", SC)
g(136, "Consider the following statements with reference to the Bhoodan Movement:\n1. Vinoba Bhave organized 'The Sarvodaya Samaj' to take up the work of non-violent transformation in India\n2. Jayaprakash Narayan withdrew from active politics to join the Bhoodan Movement in 1953\n3. In the wake of the Bhoodan Movement the first donation of land was made in the village of Pochampalli in Telangana\nHow many of the statements given above is/are correct?",
  ["1", "2", "3", "None"], "C", MH + "Post-Independence India", 30,
  "All three statements follow the standard textbook account: Vinoba Bhave's Sarvodaya Samaj, Jayaprakash Narayan's move to Bhoodan, and the first land gift at Pochampalli in 1951.", "Bhoodan Movement", SC)
g(137, "Which among the following statements regarding the election of non-permanent members to the United Nations Security Council is/are correct?\n1. Five members coming from Africa and Asia, one from Eastern Europe, two from Latin America and two from Western Europe and other states\n2. Six members are elected each year by the General Assembly for two year term\nSelect the correct answer using the code given below:",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", "International Relations > International Organisations > UN System & Multilateral Institutions", 25,
  "The ten non-permanent seats are split 5 (Africa and Asia), 1 (Eastern Europe), 2 (Latin America) and 2 (Western Europe and others). Five members are elected each year, not six.", "UNSC non-permanent members", S2)
g(138, "Which one of the following provisions of the Constitution of India deals with District Planning Committee?", ["243ZD", "243ZB", "243ZE", "243ZC"], "A", PO + "Federalism > Centre-State Relations", 25,
  "Article 243ZD provides for the District Planning Committee.", "Article 243ZD")
g(139, "Consider the following statements about Attorney-General in India:\n1. She/he is the first law officer of the Government of India\n2. She/he has a right to speak in any House of Parliament without any right to vote\n3. She/he is appointed by the President of India\n4. She/he is a whole-time counsel for the Government in the court of law\nHow many of the statements given above is/are correct?",
  ["1", "2", "3", "4"], "C", PO + "Union Executive > Attorney General & Constitutional Legal Officers", 25,
  "Statements 1 to 3 are correct. The Attorney-General is not a whole-time counsel of the Government and may practise privately, so statement 4 is wrong.", "Attorney-General", SC)
g(140, "Which one among the following states was NOT impacted by the Land Boundary Agreement Treaty between India and Bangladesh (2015)?", ["West Bengal", "Assam", "Tripura", "Arunachal Pradesh"], "D", CA + "International Relations > Bilateral Relations".replace("Current Affairs > ", ""), 25,
  "The 2015 land boundary agreement affected the Indian states bordering Bangladesh: West Bengal, Assam, Tripura and Meghalaya. Arunachal Pradesh does not border Bangladesh.", "Land Boundary Agreement")
g(141, "The 480 MW Phukot Karnali Hydro Electric Project is situated in", ["Thailand", "Indonesia", "Nepal", "Bhutan"], "C", CA + "Economy & Finance > Energy & Strategic Resources".replace("Current Affairs > ", ""), 25,
  "The Phukot Karnali project is on the Karnali river in Nepal.", "Phukot Karnali")
g(142, "Consider the following statements about a river:\nThis river originates in the Hindu Kush mountain range and flows into Hamoun wetlands after covering a long stretch of about 1,100 km. There has been serious conflicts between two neighbouring nations regarding the sharing of water from this river.\nIdentify the river from the following:",
  ["Mekong", "Tarim", "Indus", "Helmand"], "D", WG + "World Rivers, Seas & Waterways", 25,
  "The Helmand rises in the Hindu Kush and ends in the Hamoun wetlands; Afghanistan and Iran dispute its water.", "Helmand river")
g(143, "Match List I with List II and select the correct answer using the code given below the Lists:\n\nList I (Bilateral Exercise): A. Garuda Shakti; B. Nomadic Elephant; C. Mitra Shakti; D. Dharma Guardian\nList II (Participating Country): 1. India and Japan; 2. India and Sri Lanka; 3. India and Mongolia; 4. India and Indonesia",
  ["A-4, B-2, C-3, D-1", "A-4, B-3, C-2, D-1", "A-1, B-3, C-2, D-4", "A-1, B-2, C-3, D-4"], "B", CA + "Defence & Security > Military Exercises".replace("Current Affairs > ", ""), 25,
  "Garuda Shakti is with Indonesia, Nomadic Elephant with Mongolia, Mitra Shakti with Sri Lanka and Dharma Guardian with Japan.", "Bilateral exercises", MT)
g(144, "Consider the following statements about gallantry awards in India:\n1. Post-independence, first three gallantry awards were instituted on 26th January, 1950\n2. The first three gallantry awards were Ashoka Chakra Class-I, Ashoka Chakra Class-II and Ashoka Chakra Class-III\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", CA + "Defence & Security > Defence Institutions & Agreements".replace("Current Affairs > ", ""), 30,
  "The first three gallantry awards (Param Vir Chakra, Maha Vir Chakra and Vir Chakra) were instituted with effect from 26 January 1950. The Ashoka Chakra classes were the peacetime awards, so statement 2 is wrong.", "Gallantry awards", S2)
g(145, "Consider the following statements about Centralized Laboratory Network (CLN):\n1. CLN works to test vaccines which can be used during pandemic\n2. India is a member of CLN\n3. CLN is a part of the Coalition for Epidemic Preparedness Innovations (CEPI)\nWhich of the statements given above is/are correct?",
  ["1 only", "2 and 3 only", "1 and 2 only", "1, 2 and 3"], "D", CA + "Science & Technology > Science Institutions & Programmes".replace("Current Affairs > ", ""), 30,
  "The CEPI-funded Centralised Laboratory Network tests vaccines against epidemic and pandemic diseases. Indian institutions (THSTI, and ICMR-NIV from 2023) are members. All three statements are correct.", "CEPI Centralised Laboratory Network", S3)
g(146, "Consider the following statements about Kavach, the automatic train protection system:\n1. It is designed and developed by Research Design and Standard Organisation (RDSO) in collaboration with Railway Technical Research Institute (RTRI), Japan\n2. The trials of Kavach were facilitated by the Southern Railway\n3. Kavach is a state-of-the-art electronic system with Safety Integrity Level-4 (SIL-4)\nWhich of the statements given above is/are correct?",
  ["1 only", "3 only", "1 and 2 only", "1, 2 and 3"], "B", CA + "Defence & Security > Defence Technology".replace("Current Affairs > ", ""), 30,
  "Kavach was developed by the RDSO with Indian industry (not RTRI, Japan), and its trials were run on the South Central Railway. It is a SIL-4 system, so only statement 3 is correct.", "Kavach", S3)
g(147, "The Nova Kakhovka dam, which was in news recently, is situated in", ["Belarus", "Turkey", "Ukraine", "Poland"], "C", CA + "International Relations > Bilateral Relations".replace("Current Affairs > ", ""), 15,
  "The Nova Kakhovka dam on the Dnipro river is in Ukraine; it was breached in June 2023.", "Nova Kakhovka dam")
g(148, "Aaron Finch, who recently retired from international cricket, was captain of men's cricket team of which one of the following countries?", ["South Africa", "Australia", "England", "New Zealand"], "B", CA + "Sports > Cricket".replace("Current Affairs > ", ""), 10,
  "Aaron Finch captained Australia's white-ball sides.", "Aaron Finch")
g(149, "Which one of the following is the name of the dashboard launched recently by the Reserve Bank of India to assess and monitor the progress of financial inclusion by capturing relevant parameters?",
  ["Pragya", "Antardrishti", "Divyachakshu", "Antahgyan"], "B", CA + "Economy & Finance > Infrastructure & Connectivity".replace("Current Affairs > ", ""), 25,
  "Antardrishti is the RBI's financial inclusion dashboard (2022).", "RBI Antardrishti")
g(150, "'Sengol', installed in the new Parliament building of India, was seen as a symbol of the path of service, duty and nation in which Empire of the past?", ["Gupta Empire", "Shunga Empire", "Pandyan Empire", "Chola Empire"], "D", CA + "Culture & Heritage > Heritage".replace("Current Affairs > ", ""), 15,
  "The Sengol is tied to the Chola tradition of handing over power with a sceptre.", "Sengol")
F(127, "Salem steel plant is also sometimes said to draw water from the Mettur (Kaveri) system; DP keys (b) as the clearly wrong statement")
F(131, "Distance-time graph options; DP keys the curved graph since speed changes with time")
F(136, "Date of Jayaprakash Narayan joining Bhoodan (1953 vs 1954) varies by source; DP keys all three correct")
F(144, "Sources differ on which three awards were 'first'; DP keys statement 1 correct and statement 2 wrong")
F(146, "Statements 1 and 2 are doubtful; DP keys SIL-4 statement only")
