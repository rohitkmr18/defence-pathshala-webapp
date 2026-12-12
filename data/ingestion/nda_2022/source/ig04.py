from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part B General Knowledge, Q109-130 (publisher solved-paper reprint, English)
PH = "Science & Technology > Physics > "
CH = "Science & Technology > Chemistry > "
BI = "Science & Technology > Biology/Life Sciences > "
PG = "Geography > Physical Geography > "
IG = "Geography > Indian Geography > "
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
CODE = "\n\nSelect the correct answer using the code given below:"

PGE = "Geography > Physical Geography > "
EM = PGE + "Earth Motions & Geographical Coordinates"
GM = PGE + "Geomorphology & Earth Surface Processes"
NH = PGE + "Natural Hazards"
MHS = "History > Modern History > "
CODE = "\n\nSelect the correct answer using the code given below:"

Q(109, "While watching news, you hear about a place, of which you had never heard earlier. You want to know more about the place and you want to locate it on the map. Which of the following is/are required for you to be able to locate the place on the map?",
  ["Only latitude of the place", "Only longitude of the place", "Both longitude and latitude of the place", "Latitude, longitude and altitude of the place"], "C", EM, 15,
  "A place on a map is fixed by its latitude and longitude together. Altitude is not needed for a position on a flat map.\nAnswer: (c)", theme="Locating a place on a map")
Q(110, "Which one of the following statements with respect to Global Positioning System (GPS) is not correct?",
  ["It is based on network of satellites, orbiting above the Earth.", "It is based on the system of triangulation.", "GPS receivers provide location in terms of latitude, longitude and altitude.", "It provides information exclusively for military operations."], "D",
  "Current Affairs > Science & Technology > Digital Technology", 15,
  "GPS is a civil and military service: satellites in orbit, position fixed by triangulation (trilateration), reported as latitude, longitude and altitude. It is not exclusive to the military.\nAnswer: (d)", theme="Features of GPS")
Q(111, "Which one of the following is not Constitutional Commission of India?",
  ["The National Commission for Scheduled Castes", "The National Commission for Scheduled Tribes", "The National Commission for Backward Classes", "The National Commission for Women"], "D",
  "Polity > Constitutional & Statutory Bodies > Constitutional Bodies", 25,
  "The commissions for Scheduled Castes, Scheduled Tribes (Articles 338, 338A) and Backward Classes (Article 338B) have constitutional status. The National Commission for Women is statutory, set up under the 1990 Act.\nAnswer: (d)", theme="Constitutional versus statutory commissions")
Q(112, "Which Chinese traveller in ancient India wrote the diary called 'Records of the Travels to Middle India'?",
  ["Wang Xuance", "Xuanzang", "Yijing", "Li Yibiao"], "B", "History > Ancient History > Literature, Science & Inscriptions", 30,
  "The travel account of Xuanzang (Hiuen Tsang), who visited India in the 7th century, is the best-known Chinese record of travels in India.\nAnswer: (b)", theme="Chinese travellers to India")
F(112, "Title in the stem does not match any traveller's known work exactly (Xuanzang's is 'Records of the Western Regions'); DP follows the printed key (b)")
Q(113, "The elections to the Lower House of the Parliament of India, held in 2019, constituted the", ["14th Lok Sabha", "15th Lok Sabha", "16th Lok Sabha", "17th Lok Sabha"], "D",
  "Polity > Elections > Electoral System", 10,
  "The 2014 election formed the 16th Lok Sabha and the 2019 election formed the 17th.\nAnswer: (d)", theme="Lok Sabha of 2019")
Q(114, "Panchayati Raj Institutions are primarily the institutions of", ["Popular Government", "Self-Government", "Federal Government", "Quasi-Government"], "B",
  "Polity > Local Government > Panchayati Raj", 15,
  "Under Article 243B and the 73rd Amendment, Panchayati Raj Institutions are institutions of local self-government.\nAnswer: (b)", theme="Nature of PRIs")
Q(115, "Which of the following is/are the right/rights mentioned in the 'American Declaration of Independence'?\n\n1. Life\n\n2. Liberty\n\n3. Pursuit of Happiness\n\n4. Fraternity" + CODE,
  ["1 only", "1 and 2 only", "1, 2 and 3", "2, 3 and 4"], "C", "History > World History > Global Intellectual & Cultural History", 20,
  "The Declaration of 1776 names life, liberty and the pursuit of happiness as unalienable rights. 'Fraternity' belongs to the French slogan.\nAnswer: (c)", pattern="4-Statement Combination", theme="Rights in the American Declaration")
Q(116, "Who among the following American Presidents described democracy as \"Government of the People, for the People and by the People\"?",
  ["Abraham Lincoln", "Thomas Jefferson", "George Washington", "John F. Kennedy"], "A", "Polity > Political Theory > Political Concepts & Ideologies", 10,
  "Lincoln used this definition in the Gettysburg Address (1863).\nAnswer: (a)", theme="Lincoln's definition of democracy")
Q(117, "Inhabitants are unaware of the speed of rotation of the planet Earth because\n\n1. The angular velocity is constant for each place on the Earth's surface\n\n2. The atmosphere rotates with the Earth\n\n3. There are no nearby objects, either stationary or moving at a rate different from that of the Earth.\n\nWhich of the above is/are the correct explanation(s)?",
  ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], "D", EM, 35,
  "All three hold: every place turns with the same angular velocity, the air moves along with the Earth, and nothing nearby moves differently to give a sense of relative motion.\nAnswer: (d)", pattern="3-Statement Combination", theme="Why we do not feel Earth's rotation")
Q(118, "While travelling to a hilly region, you notice a massive boulder, which was loosened by heavy rains and moved downhill. This has resulted due to which of the following processes?\n\n1. Mass wasting\n\n2. Erosion\n\n3. Weathering" + CODE,
  ["1 only", "1 and 2 only", "2 and 3 only", "1, 2 and 3"], "D", GM, 40,
  "Step 1: Rain loosened the rock: weathering.\nStep 2: It then moved down the slope under gravity: mass wasting.\nStep 3: Movement of the debris from its original place is also erosion in the broad sense.\nAnswer: (d)", pattern="3-Statement Combination", theme="Weathering, mass wasting and erosion")
F(118, "Whether 'erosion' applies to gravity-driven mass wasting is debatable; DP follows the printed key (d)")
Q(119, "Which of the following statements in respect of landslides are correct?\n\n1. These occur only on gentle slopes during rain.\n\n2. They generally occur in clay-rich soil.\n\n3. Earthquakes trigger landslides." + CODE,
  ["1 and 2 only", "1 and 3 only", "2 and 3 only", "1, 2 and 3"], "C", NH, 25,
  "Statement 1 is wrong: landslides occur mostly on steep slopes and not only during rain. Statements 2 and 3 are right: clay-rich soil slips when wet, and earthquakes trigger slides.\nAnswer: (c)", pattern="3-Statement Combination", theme="Landslide causes")
Q(120, "Consider the following features about a geographical phenomenon:\n\n1. Torrents of snow and ice roaring down a steep mountain side\n\n2. It is hazardous to skiers and mountaineers\n\n3. It involves a mix of falling, rolling, sliding and flowing of materials\n\nWhich of the following phenomena can be identified with the above features?",
  ["Slump and earthflow", "Avalanche", "Landslide", "Rockslide"], "B", NH, 20,
  "Snow and ice rushing down a mountain slope, dangerous to skiers and climbers, describes an avalanche.\nAnswer: (b)", pattern="3-Statement Combination", theme="Identifying an avalanche")
Q(121, "The real beginning of western education in India can be dated from", ["the Charter Act of 1813", "the Charter Act of 1793", "the Sarda Act of 1929", "the Macaulay's Minute on Indian Education, 1835"], "D",
  MHS + "British Administration & Constitutional Development", 30,
  "Macaulay's Minute of 1835 settled the 'Orientalist–Anglicist' debate in favour of English-medium Western education, and is taken as its real beginning.\nAnswer: (d)", theme="Beginning of western education")
Q(122, "The term 'Industrial Revolution' was first used by", ["J. A. Blanqui", "T. S. Ashton", "Arnold Toynbee", "R. H. Tawney"], "C",
  "History > World History > Industrial Revolution", 35,
  "Arnold Toynbee's 1884 lectures popularised the term in English and it is credited to him in standard textbooks.\nAnswer: (c)", theme="Origin of the term Industrial Revolution")
F(122, "Blanqui used the term earlier in French (1837); DP follows the printed key (c) Toynbee")
Q(123, "The Khudai Khidmatgar (Servants of the God) was organized by", ["Mahatma Gandhi", "Khan Abdul Ghaffar Khan", "M. A. Jinnah", "M. M. Malaviya"], "B",
  MHS + "Indian National Movement", 15,
  "Khan Abdul Ghaffar Khan founded the Khudai Khidmatgar in 1929 in the North-West Frontier Province.\nAnswer: (b)", theme="Khudai Khidmatgar")
Q(124, "The Mahad Satyagraha of 1927 was organized by", ["B. R. Ambedkar", "Mahatma Gandhi", "S. C. Bose", "Lokmanya Tilak"], "A",
  MHS + "Socio-Religious Reform", 15,
  "Dr B. R. Ambedkar led the Mahad Satyagraha at the Chavdar tank, Mahad, to assert Dalits' right to public water.\nAnswer: (a)", theme="Mahad Satyagraha")
Q(125, "The Satyashodhak Samaj (Truth-Seeking Society) was set up by", ["Vinoba Bhave", "Jyotiba Phule", "B. R. Ambedkar", "C. Rajagopalachari"], "B",
  MHS + "Socio-Religious Reform", 15,
  "Jyotiba Phule founded the Satyashodhak Samaj in 1873 in Maharashtra.\nAnswer: (b)", theme="Satyashodhak Samaj")
Q(126, "The 13th Century text Lekhapaddhati gives us information on which one of the following topics?", ["Art of writing", "Essay writing", "Legal document", "Epigraphic style"], "C",
  "History > Medieval History > Literature, Architecture & Arts", 35,
  "The Lekhapaddhati, a 13th-century Gujarat text, is a collection of model legal documents such as grants, deeds and letters.\nAnswer: (c)", theme="Lekhapaddhati")
Q(127, "Nkrumah was one of the five leaders, who comprised the core of the Non-Aligned Movement (NAM). He was the leader of which country in Africa?", ["Nigeria", "Kenya", "Uganda", "Ghana"], "D",
  "International Relations > International Political Concepts > Non-Aligned Movement", 15,
  "Kwame Nkrumah led Ghana to independence in 1957 and was a founding figure of the NAM.\nAnswer: (d)", theme="Nkrumah and NAM")
Q(128, "The idea of Planning in Independent India was drawn from", ["the Bombay Plan", "the demand made by peasants", "the demand made by workers' unions", "the Gandhian vision of India's future"], "A",
  "Economy > Development & Welfare > Economic Planning", 30,
  "The 1944 Bombay Plan, drawn up by leading industrialists, set out a framework of state-led planning that shaped the post-Independence approach.\nAnswer: (a)", theme="Origin of planning in India")
Q(129, "Nisarga, Gati, Nivar, Tauktae and Yaas are names of", ["new fighter aircrafts", "tourist places", "weather stations", "cyclones"], "D",
  PGE + "Climatology", 10,
  "These are names given to recent tropical cyclones in the North Indian Ocean region.\nAnswer: (d)", theme="Cyclone names")
Q(130, "Which one of the following States/UTs was connected to the Indian Railways network in the year 2021?", ["Mizoram", "Ladakh", "Manipur", "Sikkim"], "C",
  "Geography > Indian Geography > Transport & Connectivity", 35,
  "Manipur has rail links through Jiribam, but the stem's '2021' is not tied to a clear connection date.\nAnswer: (c)", theme="Railway connectivity of States/UTs")
W(130, "Source defect: Mizoram (Bairabi) and Manipur (Jiribam) both had a railhead before 2021, so the stem has two defensible answers. Proposed fix: replace the stem with 'Which one of the following is not yet connected to the Indian Railways network?' and keep options (b)/(d) as only candidates.")
