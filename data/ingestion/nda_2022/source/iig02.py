from qfmt import Q, P, F, W

# NDA II 2022 GAT, Set A (DFRG-U-TAG), Part B General Knowledge, Q74-97 (English pages 19-25, odd)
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


g(74, "Silver artefacts get tarnished in air due to the formation of",
  ["silver chloride", "silver oxide", "silver sulphide", "silver sulphate"], "C", CH + "Metals, Non-Metals & Metallurgy", 15,
  "Silver reacts with traces of hydrogen sulphide in air to form a black coating of silver sulphide, which is the tarnish.", "Tarnishing of silver")
g(75, "Human eye can see objects at different distances with contrasting illuminations. This is due to",
  ["far-sightedness", "near-sightedness", "far-sightedness and near-sightedness", "accommodation of eye"], "D", PH + "Geometrical & Physical Optics", 25,
  "Far- and near-sightedness are defects of vision. The ability of the eye to adjust its focal length with the ciliary muscles so objects at varying distances are seen clearly is accommodation.", "Accommodation of the eye")
g(76, "Which one of the following hormones increases the heartbeat in mammals?",
  ["Insulin", "Melatonin", "Thyroxine", "Adrenaline"], "D", BI + "Human Anatomy & Systemic Physiology", 15,
  "Adrenaline released from the adrenal medulla in emergencies raises the heart rate and blood pressure.", "Hormone raising heart rate")
g(77, "The digestion of fat in human intestine is performed by",
  ["trypsin", "bile and lipase", "bile and amylase", "bile and pepsin"], "B", BI + "Human Anatomy & Systemic Physiology", 20,
  "Bile emulsifies fats and the enzyme lipase breaks them into fatty acids and glycerol; trypsin acts on proteins, amylase on starch and pepsin on proteins in the stomach.", "Fat digestion")
g(78, "Which one of the following statements about animal cells and plant cells is correct?",
  ["Animal cells have only cell membrane not cell wall, whereas plant cells have only cell wall not cell membrane.", "Animal cells have only cell membrane not cell wall, but plant cells have both.", "Both animal and plant cells have cell membrane and cell wall.", "Only some cells of animals have cell wall and all plant cells have cell membrane."], "B",
  BI + "Cytology & Cell Architecture", 15,
  "Animal cells lack a cell wall and are bounded by the plasma membrane; plant cells have a cellulose cell wall outside the plasma membrane.", "Cell wall and cell membrane")
g(79, "Lymph is a tissue fluid present in intercellular spaces. It resembles to",
  ["digestive juice", "cytoplasmic fluid", "urine", "plasma"], "D", BI + "Human Anatomy & Systemic Physiology", 20,
  "Lymph is plasma-like in composition but has less protein and contains white blood cells.", "Composition of lymph")
g(80, "The breakdown of glucose in cytoplasm results in the formation of",
  ["pyruvate and energy", "pyruvate and carbon dioxide", "pyruvate and oxygen", "pyruvate and nitrogen"], "A", BI + "Biomolecules, Enzymes & Bioenergetics", 20,
  "Glycolysis in the cytoplasm splits glucose into two molecules of pyruvate and releases a small amount of energy as ATP; carbon dioxide appears only in later steps.", "Glycolysis products")
g(81, "Rafael Nadal defeated whom among the following to win the French Open Tennis Tournament, 2022?",
  ["Austin Krajicek", "Ivan Dodig", "Casper Ruud", "Joran Vliegen"], "C", CA + "Sports > Other Sports", 15,
  "Rafael Nadal beat Norway's Casper Ruud in the final of the 2022 French Open to win his 14th title there.", "French Open 2022 final")
g(82, "eSanjeevani, the free telemedicine service of the Government of India, was recently integrated with the",
  ["Ayushman Bharat Digital Mission", "Aam Aadmi Bima Yojana", "Pradhan Mantri Suraksha Bima Yojana", "Universal Health Insurance Scheme"], "A", CA + "Polity & Governance > Government Schemes & Policies".replace("Current Affairs > ", ""), 25,
  "In 2022 eSanjeevani was integrated with the Ayushman Bharat Digital Mission so patients can link their health records.", "eSanjeevani and ABDM")
g(83, "Which of the following statements about 'SHRESHTA' scheme, launched recently by the Government of India, is/are correct?\n\n1. This scheme is for residential education for students in high school in targeted areas.\n2. It provides for high quality education for meritorious but poor Scheduled Caste students.\n\nSelect the correct answer using the code given below.",
  STD2, "C", CA + "Polity & Governance > Government Schemes & Policies".replace("Current Affairs > ", ""), 30,
  "SHRESHTA is the Scheme for Residential Education for Students in High Schools in Targeted Areas, giving quality residential schooling to meritorious Scheduled Caste students from poor families, so both statements are correct.", "SHRESHTA scheme", S2)
g(84, "In a recent judgement, the Supreme Court of India directed that every protected forest, national park and wildlife sanctuary across the country should have a mandatory eco-sensitive zone (ESZ) of a minimum of",
  ["1 km starting from their demarcated boundaries", "2 km starting from their demarcated boundaries", "3 km starting from their demarcated boundaries", "5 km starting from their demarcated boundaries"], "A", CA + "Environment & Ecology > Environmental Governance".replace("Current Affairs > ", ""), 25,
  "In June 2022 the Supreme Court ordered a mandatory eco-sensitive zone of at least 1 km from the demarcated boundary of every protected forest, national park and wildlife sanctuary.", "Supreme Court on eco-sensitive zones")
g(85, "Who among the following is the author of the book, Tomb of Sand?",
  ["Arundhati Roy", "Geetanjali Shree", "Chetan Bhagat", "Jhumpa Lahiri"], "B", CA + "Culture & Heritage > Literature & Books".replace("Current Affairs > ", ""), 15,
  "Geetanjali Shree wrote the Hindi novel Ret Samadhi, whose English translation 'Tomb of Sand' won the 2022 International Booker Prize.", "Tomb of Sand")
g(86, "Who among the following invented the flying shuttle?",
  ["James Hargreaves", "John Kay", "Richard Arkwright", "Humphry Davy"], "B", WH + "Industrial Revolution", 15,
  "John Kay patented the flying shuttle in 1733, speeding up weaving. Hargreaves invented the spinning jenny and Arkwright the water frame.", "Flying shuttle")
g(87, "Where did Netaji Subhas Chandra Bose announce the formation of the Government of Free India in 1943?",
  ["Singapore", "Shanghai", "Berlin", "Mandalay"], "A", MH + "Indian National Movement", 15,
  "On 21 October 1943 Bose proclaimed the Provisional Government of Free India (Azad Hind) in Singapore.", "Azad Hind government")
g(88, "Who among the following introduced the 'Objective Resolution' in the Constituent Assembly on 13th December, 1946?",
  ["Jawaharlal Nehru", "Rajendra Prasad", "B. R. Ambedkar", "Alladi Krishnaswami Aiyar"], "A", PO + "Constitutional Framework > Constitutional Structure".replace("Polity > ", ""), 10,
  "Jawaharlal Nehru moved the Objective Resolution on 13 December 1946; it later became the basis of the Preamble.", "Objective Resolution")
g(89, "Consider the following historical events:\n\n1. Gandhi-Irwin Pact\n2. Second Round Table Conference\n3. Peasant Movement in Bardoli\n4. Peasant Movement in Kheda\n\nWhich one of the following is the correct chronological order (starting from the earliest) of the above events?",
  ["4-1-3-2", "4-3-1-2", "3-1-2-4", "1-2-4-3"], "B", MH + "Gandhian Movements", 25,
  "The Kheda satyagraha was in 1918, the Bardoli satyagraha in 1928, the Gandhi-Irwin Pact in March 1931 and the Second Round Table Conference in late 1931, so the order is 4-3-1-2.", "Order of Gandhian movements", CHR)
g(90, "Which of the following statements about the Unionist Party is/are correct?\n\n1. It was a political party representing the interests of landholders in Punjab.\n2. It was opposed to the idea of the partition of India as India and Pakistan.\n\nSelect the correct answer using the code given below.",
  STD2, "C", MH + "Independence & Partition", 30,
  "The Unionist Party drew its support from the landed classes of Punjab, including Muslim, Hindu and Sikh landlords, and its leaders opposed the Muslim League's demand for Pakistan and the partition of the country, so both statements are correct.", "Unionist Party of Punjab", S2)
g(91, "Which one of the following statements about metamorphic rocks is not correct?",
  ["Due to segregation of minerals into wavy bands or platy surfaces, some metamorphic rocks develop foliations.", "Where the foliations develop into broad mineral bands, the metamorphic rock is extremely hard.", "Where the foliations are moderately thin, the metamorphic rock tends to flake apart.", "Rocks that originally were composed of one dominant mineral are often foliated by metamorphism."], "D",
  PG + "Rocks & Minerals", 35,
  "Rocks made mostly of one mineral, such as quartz sandstone becoming quartzite or limestone becoming marble, are typically non-foliated because there are no differing mineral grains to segregate into bands. Statement (d) is therefore the incorrect one.", "Foliation in metamorphic rocks")
g(92, "Which one of the following 'discontinuities' separates the Earth's crust from the mantle?",
  ["Gutenberg", "Mohorovicic", "Conrad", "Repetti"], "B", PG + "Earth Interior & Geotectonics", 15,
  "The Mohorovicic (Moho) discontinuity marks the boundary between the crust and mantle; Gutenberg separates mantle and core, Conrad the upper and lower crust, and Repetti the upper and lower mantle.", "Crust-mantle discontinuity")
g(93, "Which one of the following cities of the world would represent the greatest linear velocity of rotation of the Earth?",
  ["Kampala, Uganda", "St. Petersburg, Russia", "Madrid, Spain", "Stockholm, Sweden"], "A", PG + "Earth Motions & Geographical Coordinates", 20,
  "Linear velocity of rotation is greatest at the equator and falls towards the poles. Kampala lies almost on the equator (about 0.3°N), while the other cities are at much higher latitudes.", "Linear velocity and latitude")
g(94, "What will happen if you are flying east across the International Date Line?",
  ["You will lose 12 hours", "You will gain 12 hours", "You will gain 24 hours", "You will lose 24 hours"], "C", PG + "Earth Motions & Geographical Coordinates", 30,
  "Crossing the International Date Line from west to east, the calendar date is set back by one day, so a traveller gains a day, i.e. 24 hours.", "Crossing the date line eastwards")
g(95, "The Prime Meridian does not pass through which one of the following African countries?",
  ["Morocco", "Algeria", "Mali", "Ghana"], "A", PG + "Earth Motions & Geographical Coordinates", 25,
  "In Africa the Prime Meridian crosses Algeria, Mali, Burkina Faso, Togo and Ghana. It does not pass through Morocco.", "Prime Meridian and Africa")
g(96, "Piecing together the puzzle of geologic time to create and analyze historical maps of the Earth is known as",
  ["paleoclimatology", "paleogeomorphology", "paleolithology", "paleogeography"], "D", PG + "Geomorphology & Earth Surface Processes", 25,
  "Paleogeography is the study and reconstruction of the physical geography and maps of the Earth in past geologic periods.", "Paleogeography")
g(97, "What is the nature of velocity-time graph for a car moving with uniform acceleration?",
  ["Parabola", "Logarithmic", "Straight line", "Exponential"], "C", PH + "Classical Mechanics, Motion & Gravitation", 15,
  "With constant acceleration v = u + at, which is linear in t, so the velocity-time graph is a straight line.", "v-t graph for uniform acceleration")
