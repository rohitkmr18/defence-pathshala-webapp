from qfmt import Q, P, F

# NDA I 2023 General Ability Test, Set A (ASGT-F-ENG), Part A English, Q1-50 (booklet pages 2-9)
ERR = "Directions: Each item has a sentence with three underlined parts labelled (a), (b) and (c). Find whether there is any error in an underlined part. If there is no error, the answer is (d) No Error.\n\n"
SYN = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is nearest in meaning to the underlined word.\n\n"
ANT = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is opposite in meaning to the underlined word.\n\n"
PARTS = "Directions: The parts of the sentence have been jumbled and labelled P, Q, R and S. Re-arrange the parts to form a meaningful sentence.\n\n"
IDM = "Directions: An idiom/phrase is given followed by four alternative meanings. Select the most appropriate meaning.\n\n"
SPA = "Vocabulary > Synonyms > Contextual Meaning"
ANA = "Vocabulary > Antonyms > Contextual Meaning"
SP = "Sentence Organisation > Ordering of Sentence Parts > Sentence Parts"
IM = "Vocabulary > Idioms and Phrases > Idiom Meaning"
ORD = "Ordering/Sequence"

NE = "No Error"


def err(n, parts, key, sub, expl, diff=25, theme=""):
    sent = " ".join(f"__{p}__ ({c})" for p, c in zip(parts, "abc"))
    Q(n, ERR + sent, parts + [NE], key, f"Grammar and Usage > Spotting Errors > {sub}", diff, expl, theme=theme)


err(1, ["Over long periods of time,", "layers of sediments builds up", "to a height of a few kilometers."], "B", "Subject-Verb Agreement",
    "The plural subject 'layers' needs 'build up', not 'builds up'.\nAnswer: (b)", 20, "Plural subject with a singular verb")
err(2, ["When a gas is", "cooled down it turns into a liquid", "from a process called condensation."], "C", "Prepositions",
    "A process is named with 'by' or 'through', not 'from': 'by a process called condensation'.\nAnswer: (c)", 25, "Preposition before 'process'")
err(3, ["If you want", "to know the news", "you can read a newspaper."], "D", "Tenses",
    "The sentence is correct: a present condition followed by a present-tense result.\nAnswer: (d)", 15, "Correct conditional sentence")
err(4, ["Columbus made his", "first voyage from Europe to America", "on 1492."], "C", "Prepositions",
    "A year takes 'in', not 'on': 'in 1492'.\nAnswer: (c)", 15, "Preposition before a year")
err(5, ["Whenever the sky is", "clear, you can see", "the stars in the night."], "D", "Prepositions",
    "No clear error is intended: the sentence reads naturally.\nAnswer: (d)", 30, "Whenever clause and 'stars in the night'")
err(6, ["I'm not working tomorrow,", "so I don't had to", "get up early."], "B", "Tenses",
    "After 'don't' the verb stays in its base form: 'so I don't have to'.\nAnswer: (b)", 15, "Auxiliary 'do' with a past form")
err(7, ["She didn't", "tell anybody", "about her plans."], "D", "Tenses",
    "The sentence is correct: 'didn't' takes the base verb 'tell'.\nAnswer: (d)", 15, "Correct negative past sentence")
err(8, ["She wouldn't have", "has an accident,", "if she had driven carefully."], "B", "Tenses",
    "Third conditional: 'wouldn't have' takes the past participle, so 'had an accident'.\nAnswer: (b)", 20, "Third conditional")
err(9, ["I will watch film", "if I finish the work", "in time."], "A", "Articles",
    "A singular countable noun needs an article: 'I will watch a film'.\nAnswer: (a)", 20, "Missing article before 'film'")
err(10, ["In 1989, the government", "did an about-face and Iran restored", "it's family planning program."], "C", "Pronouns",
    "'It's' means 'it is'; the possessive is 'its'.\nAnswer: (c)", 15, "Its and it's")

F(5, "'In the night' is acceptable but 'at night' is standard; DP treats the sentence as having no error")
F(17, "'Contention' can mean a dispute or being in the running; DP picks 'chance of winning' from the sentence")
F(30, "Only RQPS gives a meaningful order, though the wording is awkward")
F(47, "'Shrewd' and 'clever' both fit 'sharp as a tack'; DP picks 'clever'")


def syn(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, SYN + sent, opts, key, SPA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def ant(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, ANT + sent, opts, key, ANA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


syn(11, "During the pandemic the __indigent__ people had to suffer a lot.", ["very poor", "opulent", "solvent", "prosperous"], "A",
    "Indigent means very poor; opulent, solvent and prosperous are its opposites.", 15, "Indigent")
syn(12, "She had no idea what made him angry in one minute and __jovial__ the next.", ["aggrieved", "melancholic", "doleful", "mirthful"], "D",
    "Jovial means cheerful; mirthful is the closest.", 15, "Jovial")
syn(13, "It is sheer __lunacy__ to drive a car in this frosty weather.", ["prudence", "normalcy", "insanity", "sanity"], "C",
    "Lunacy means madness; insanity is the match.", 10, "Lunacy")
syn(14, "Operating on a child with cancer needs __meticulous__ planning and teamwork.", ["strong", "long", "playful", "scrupulous"], "D",
    "Meticulous means extremely careful and precise; scrupulous is the closest.", 20, "Meticulous")
syn(15, "The thrill of over-speeding the vehicle can be __exhilarating__, but it is important not to take the consequences lightly.", ["humdrum", "dreary", "exciting", "agitating"], "C",
    "Exhilarating means thrilling; exciting is the match. Humdrum and dreary are opposites.", 10, "Exhilarating")
syn(16, "The __redemption__ will now depend on his new strategy of inclusiveness.", ["retrieval", "forfeiture", "corporation", "desecration"], "A",
    "Redemption means recovery or being set right; retrieval is the nearest. Forfeiture is loss.", 30, "Redemption")
syn(17, "Only three candidates are now in __contention__ for the title.", ["involved in dispute", "in agreement with each other", "chance of winning", "amiable to each other"], "C",
    "Being in contention for a title means being in the running to win it.", 30, "Contention")
syn(18, "All my fishing __paraphernalia__ is in the car.", ["boxes", "accessories", "fuel", "food"], "B",
    "Paraphernalia means the equipment needed for an activity; accessories is the closest.", 25, "Paraphernalia")
syn(19, "The public watched in __astonishment__ as he took a sudden jump from the bridge.", ["anticipation", "hurriedly", "wonderment", "calmness"], "C",
    "Astonishment means great surprise; wonderment is the match.", 15, "Astonishment")
syn(20, "Drinking __inordinate__ amount of liquor is not good for health.", ["temperate", "exorbitant", "moderate", "regular"], "B",
    "Inordinate means excessive; exorbitant (beyond a reasonable amount) is the closest. Temperate and moderate are opposites.", 25, "Inordinate")


def parts(n, ps, key, expl, diff=25, th=""):
    stem = PARTS + "\n".join(f"{c}: {p}" for c, p in zip("PQRS", ps)) + "\n\nThe correct sequence should be:"
    Q(n, stem, ps_opts[n], key, SP, diff, expl + "\nAnswer: (" + key.lower() + ")", pattern=ORD, theme=th)


ps_opts = {
    21: ["SPRQ", "RQPS", "QRSP", "PRSQ"],
    22: ["SPRQ", "RQPS", "QRPS", "PRSQ"],
    23: ["SPRQ", "RPSQ", "RSQP", "PRSQ"],
    24: ["SPRQ", "RPSQ", "RQPS", "PRSQ"],
    25: ["SPRQ", "RQPS", "QRSP", "PRSQ"],
    26: ["SPRQ", "RQPS", "QRPS", "QSRP"],
    27: ["SPRQ", "RPSQ", "QRPS", "QSRP"],
    28: ["SPRQ", "RPQS", "RPSQ", "PQRS"],
    29: ["PQRS", "RPQS", "SQPR", "QSRP"],
    30: ["PQRS", "RPQS", "SQPR", "RQPS"],
}
parts(21, ["because I feel", "you remember it better", "when you write something,", "I make at least three drafts of a song"], "A",
      "The main clause S comes first, then the reason: 'I make at least three drafts of a song because I feel you remember it better when you write something'.", 20, "Reason clause after the main clause")
parts(22, ["for hours in the shop", "a gunman who held", "a hostage", "demanded ransom of ₹ 10 lakh"], "C",
      "'A gunman who held a hostage for hours in the shop demanded ransom of ₹ 10 lakh' gives QRPS.", 20, "Subject, relative clause, place, verb")
parts(23, ["living in Russia", "country immediately", "Ukraine has urged its citizens", "to leave the"], "B",
      "'Ukraine has urged its citizens living in Russia to leave the country immediately' gives RPSQ.", 15, "Reported request")
parts(24, ["ripping roofs off houses and raising fears of", "coast of Madagascar in the early hours,", "cyclone Emnati crashed into the southeastern", "flooding and food shortages in the region"], "C",
      "The cyclone crashed into the coast, ripping roofs and raising fears: R Q P S.", 25, "News sentence on a cyclone")
parts(25, ["ecology is protected and aquatic life thrives", "we need to utilize the resources of water", "for different purposes while", "ensuring that its natural"], "C",
      "'We need to utilize the resources of water for different purposes while ensuring that its natural ecology is protected and aquatic life thrives' gives QRSP.", 25, "Sustainable use of water")
parts(26, ["very difficult", "the poor visibility", "made the movement of traffic", "due to fog"], "D",
      "'The poor visibility due to fog made the movement of traffic very difficult' gives QSRP.", 15, "Cause then effect")
parts(27, ["avenues for the patients to indict", "but rarely is it the other way round", "there are multiple legal", "the doctors"], "B",
      "'There are multiple legal avenues for the patients to indict the doctors but rarely is it the other way round' gives RPSQ.", 25, "Legal avenues sentence")
parts(28, ["flight, and each person", "her own journey", "life is a solo", "makes his or"], "B",
      "'Life is a solo flight, and each person makes his or her own journey' gives RPSQ.", 20, "Life is a solo flight")
parts(29, ["made it evolve", "technologies and equipment has", "into a rare centre of excellence", "adoption of the latest"], "C",
      "'Adoption of the latest technologies and equipment has made it evolve into a rare centre of excellence' gives SQPR.", 20, "Adoption of technology")
parts(30, ["please mark the same", "be made in response to this notice", "if you have any complaint to", "to the concerned authority"], "D",
      "'If you have any complaint to be made in response to this notice, please mark the same to the concerned authority' gives RQPS.", 30, "Notice about complaints")

ant(31, "The parental support can __fortify__ a child's learning.", ["weaken", "encourage", "brace", "strengthen"], "A",
    "Fortify means to strengthen; its opposite is weaken.", 10, "Fortify")
ant(32, "Now we can have another __dazzling__ thought, as an outcome of my brilliant research!", ["splendid", "murky", "dazing", "fulgent"], "B",
    "Dazzling means brilliantly bright; the opposite is murky (dull, dark). Splendid and fulgent are near-synonyms.", 25, "Dazzling")
ant(33, "The group held some __clandestine__ meetings to resolve the matter.", ["secret", "covert", "sneaky", "public"], "D",
    "Clandestine means secret; the opposite is public.", 10, "Clandestine")
ant(34, "In the winters, the countryside view is __bleak__ and the house is drafty.", ["cheerless", "verdant", "desolate", "bare"], "B",
    "Bleak means barren and dreary; the opposite is verdant (green and lush). The other three are synonyms.", 25, "Bleak")
ant(35, "Amid __commotion__ the leader and his supporters remained passive.", ["quietude", "uproar", "tempest", "stir"], "A",
    "Commotion means noisy disturbance; the opposite is quietude.", 15, "Commotion")
ant(36, "He had the __audacity__ to blame him.", ["boldness", "vigour", "temerity", "politeness"], "D",
    "Audacity is impudent boldness. Boldness and temerity are synonyms; of the rest, politeness is the opposite sense.", 30, "Audacity")
ant(37, "They are making plans for the __abatement__ of the nuisance within a specified time.", ["subsidence", "ebbing", "accumulation", "mitigation"], "C",
    "Abatement is a reduction; the opposite is accumulation (build-up).", 25, "Abatement")
ant(38, "There is __exponential__ growth in the development of the scientific researches in the recent few decades.", ["aggressive", "rampant", "meager", "augmented"], "C",
    "Exponential means rapidly increasing; the opposite is meager (scanty).", 25, "Exponential")
ant(39, "He was known for his __sagacity__.", ["prudence", "wisdom", "ignorance", "sapience"], "C",
    "Sagacity is wisdom; the opposite is ignorance.", 15, "Sagacity")
ant(40, "The river Ganges __culminates__ in the Bay of Bengal.", ["concludes", "flows", "originates", "merges"], "C",
    "To culminate is to reach an end; the opposite is to originate.", 15, "Culminates")


def idm(n, phrase, opts, key, expl, diff=20):
    Q(n, IDM + phrase, opts, key, IM, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=phrase)


idm(41, "The lion's share", ["A portion of something", "The largest and the best part of something", "An important decision", "An aggressive statement"], "B",
    "'The lion's share' is the biggest and best part.", 10)
idm(42, "Spill the beans", ["Reveal a secret", "Forced to leave belongings", "Share the news", "Take offence at someone's rude behaviour"], "A",
    "'Spill the beans' means to reveal a secret.", 10)
idm(43, "Cook someone's goose", ["To assist others", "Hypnotize other's mind", "To spoil other's plans", "Inviting misfortune"], "C",
    "'Cook someone's goose' means to ruin their chances or plans.", 15)
idm(44, "Disappear into thin air", ["Lost forever", "Become forgetful", "Become uncaring", "Disappear suddenly"], "D",
    "'Vanish into thin air' means to disappear suddenly and completely, leaving no trace.", 15)
idm(45, "Put the screws on", ["Forcing someone to do what you want", "Never letting go of things", "Keep the past alive", "Using someone's trick for own benefit"], "A",
    "'Put the screws on' means to pressure someone into doing something.", 20)
idm(46, "Sit on the fence", ["Avoid meeting someone", "Waiting patiently", "Avoid taking sides", "Hiding from someone"], "C",
    "'Sit on the fence' means to avoid taking a side in a dispute.", 10)
idm(47, "Be as sharp as a tack", ["A talkative person", "A shrewd person", "A clumsy person", "A clever person"], "D",
    "'As sharp as a tack' describes a very intelligent, quick-witted person; 'clever' is the plainest match.", 25)
idm(48, "From pillar to post", ["Upside down", "Keep moving from one place to another", "Constructing a huge building", "Jumping from the top of the mountain"], "B",
    "'From pillar to post' means moving from one place to another without rest or settling.", 20)
idm(49, "Heath Robinson", ["Very complicated system or machine for doing a simple task", "Treating everyone as enemy, when they are not", "Sleeping all day, doing nothing", "Very lazy person, slow in action"], "A",
    "A Heath Robinson contrivance is an absurdly complicated device for a simple job.", 30)
idm(50, "As thick as thieves", ["Dumb person", "Good for nothing", "Someone who uses everyone for personal gain", "Very close friends who are looked upon with suspicion"], "D",
    "'As thick as thieves' means very close friends, often with a suspicion of conspiring.", 25)
