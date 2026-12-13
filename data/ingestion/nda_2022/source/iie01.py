from qfmt import Q, P, F, W

# NDA II 2022 General Ability Test, Set A (DFRG-U-TAG), Part A English, Q1-50 (booklet pages 2-9)
ANT = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is opposite in meaning to the underlined word.\n\n"
SYN = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is nearest in meaning to the underlined word.\n\n"
PARTS = "Directions: The parts of the sentence have been jumbled and labelled P, Q, R and S. Re-arrange the parts to form a meaningful sentence.\n\n"
ERR = "Directions: Each item has a sentence with three underlined parts labelled (a), (b) and (c). Find whether there is any error in an underlined part. If there is no error, the answer is (d) No Error.\n\n"
IDM = "Directions: An idiom/phrase is given followed by four alternative meanings. Select the most appropriate meaning.\n\n"
ANA = "Vocabulary > Antonyms > Contextual Meaning"
SYA = "Vocabulary > Synonyms > Contextual Meaning"
SP = "Sentence Organisation > Ordering of Sentence Parts > Sentence Parts"
IM = "Vocabulary > Idioms and Phrases > Idiom Meaning"
SE = "Grammar and Usage > Spotting Errors > "
ORD = "Ordering/Sequence"
NE = "No Error"


def ant(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, ANT + sent, opts, key, ANA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def syn(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, SYN + sent, opts, key, SYA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def parts(n, ps, opts, key, expl, diff=25, th=""):
    stem = PARTS + "\n".join(f"{c}: {p}" for c, p in zip("PQRS", ps)) + "\n\nThe correct sequence should be:"
    Q(n, stem, opts, key, SP, diff, expl + "\nAnswer: (" + key.lower() + ")", pattern=ORD, theme=th)


def err(n, ps, key, sub, expl, diff=25, th=""):
    sent = " ".join(f"__{p}__ ({c})" for p, c in zip(ps, "abc"))
    Q(n, ERR + sent, ps + [NE], key, SE + sub, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def idm(n, phrase, opts, key, expl, diff=20, th=""):
    Q(n, IDM + phrase, opts, key, IM, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


# Antonyms Q1-10
ant(1, "Human __craving__ for comfort leads to anxiety.", ["like", "dislike", "discomfort", "complacency"], "B",
    "Craving is a strong desire; the opposite is an aversion, i.e. dislike.", 25, "Craving")
ant(2, "His writings on the subject are __obscure__.", ["murky", "vague", "obvious", "uncertain"], "C",
    "Obscure means unclear or hard to understand; the opposite is obvious.", 15, "Obscure")
ant(3, "The achievements of the team have been __monumental__ in the last ten years.", ["enormous", "memorable", "striking", "unimpressive"], "D",
    "Monumental means great and impressive; the opposite is unimpressive.", 15, "Monumental")
ant(4, "His __frail__ appearance was considered a merit.", ["weak", "delicate", "sturdy", "big"], "C",
    "Frail means weak and delicate; the opposite is sturdy.", 15, "Frail")
ant(5, "The novel depicts the __hapless__ status of certain sections of society.", ["wretched", "miserable", "rural", "fortunate"], "D",
    "Hapless means unlucky; the opposite is fortunate.", 15, "Hapless")
ant(6, "Her ideas have always been __eccentric__.", ["special", "strange", "normal", "local"], "C",
    "Eccentric means unconventional or odd; the opposite is normal.", 15, "Eccentric")
ant(7, "The land appears to be __parched__.", ["dry", "desiccated", "wet", "scorched"], "C",
    "Parched means extremely dry; the opposite is wet.", 15, "Parched")
ant(8, "The newly made road was __smooth__.", ["rutted", "dangerous", "winding", "silken"], "A",
    "Smooth describes a road with an even surface; the opposite is rutted (full of grooves).", 20, "Smooth road")
ant(9, "__Plenitude__ is one major cause for environmental degradation.", ["abundance", "insufficiency", "ample", "plethora"], "B",
    "Plenitude means abundance; the opposite is insufficiency.", 20, "Plenitude")
ant(10, "The scholar quoted __irrefutable__ evidence for her thesis.", ["overwhelming", "undeniable", "certain", "questionable"], "D",
    "Irrefutable means impossible to disprove; the opposite is questionable.", 20, "Irrefutable")

# Synonyms Q11-20
syn(11, "Ravi told his friend that he had no intention to __malign__ him.", ["benign", "slander", "praise", "greet"], "B",
    "To malign is to speak ill of someone; slander is the nearest.", 20, "Malign")
syn(12, "Sheela appeared to be __vexed__.", ["clear", "calm", "displeased", "uncomplicated"], "C",
    "Vexed means annoyed; displeased is the nearest.", 15, "Vexed")
syn(13, "Do not hold any __preconception__ about people.", ["notion", "experiment", "great idea", "conceit"], "A",
    "A preconception is an idea formed in advance; notion is the nearest.", 20, "Preconception")
syn(14, "All __mortal__ elements are impermanent.", ["temporal", "immortal", "never-ending", "divinely"], "A",
    "Here mortal means subject to the limits of time and death; temporal is the nearest of the options.", 25, "Mortal")
syn(15, "The __itinerary__ of the group's visit to the hills was given to everyone.", ["invitation", "information", "schedule", "names"], "C",
    "An itinerary is a planned route and timetable of a journey; schedule is the nearest.", 15, "Itinerary")
syn(16, "The effort was to __harness__ the power of nature.", ["abuse", "benefit", "apply", "control"], "D",
    "To harness a natural force is to bring it under control so it can be used; control is the nearest.", 30, "Harness")
syn(17, "The __fickle__ nature of humans is at times the cause of great innovations.", ["vacillating", "consistent", "strong", "wily"], "A",
    "Fickle means changeable or unsteady; vacillating is the nearest.", 20, "Fickle")
syn(18, "The flood situation during the monsoon this year was __calamitous__.", ["abundance", "catastrophic", "encouraging", "welcome"], "B",
    "Calamitous means disastrous; catastrophic is the nearest.", 15, "Calamitous")
syn(19, "He was appointed as the __honorary__ member of the team.", ["paid", "invited", "accepted", "unpaid"], "D",
    "An honorary post is held without payment; unpaid is the nearest.", 20, "Honorary")
syn(20, "The church decided to __excommunicate__ him for his actions.", ["admit", "reward", "expel", "promote"], "C",
    "To excommunicate is to officially exclude from a community; expel is the nearest.", 20, "Excommunicate")

# Ordering of words in a sentence Q21-30
parts(21, ["to be successful", "what it is", "as a human being", "have you ever considered"], ["SQPR", "RQPS", "QRSP", "PRSQ"], "A",
      "'Have you ever considered what it is to be successful as a human being' gives SQPR.", 20, "Considering what success means")
parts(22, ["there is in all instance a single,", "surrender to the idea that", "authoritative truth to be discovered and defended", "many people today are willing to"],
      ["RPSQ", "SPRQ", "RPQS", "SQPR"], "D",
      "'Many people today are willing to surrender to the idea that there is in all instance a single, authoritative truth to be discovered and defended' gives SQPR.", 30, "Surrendering to a single truth")
parts(23, ["for yourself the implications of death,", "if you do not reflect and understand", "from one preacher to another", "you will go endlessly"],
      ["SRPQ", "QPSR", "RSPQ", "QRSP"], "B",
      "'If you do not reflect and understand for yourself the implications of death, you will go endlessly from one preacher to another' gives QPSR.", 30, "Reflecting on death")
parts(24, ["a way of understanding the world,", "a language represents", "and relating them to one another", "differentiating between things"],
      ["PSRQ", "SRPQ", "RSPQ", "QPSR"], "D",
      "'A language represents a way of understanding the world, differentiating between things and relating them to one another' gives QPSR.", 25, "Language and understanding the world")
parts(25, ["for India's future", "mathematics and mathematical thinking", "will be very important", "it is recognized that"],
      ["QRPS", "RPSQ", "QRSP", "SQRP"], "D",
      "'It is recognized that mathematics and mathematical thinking will be very important for India's future' gives SQRP.", 25, "Mathematics for India's future")
parts(26, ["in agriculture and veterinary sciences through", "will be enhanced sharply", "programmes integrated with general education", "the preparation of professionals"],
      ["SRPQ", "RQPS", "SPRQ", "PQRS"], "C",
      "'The preparation of professionals in agriculture and veterinary sciences through programmes integrated with general education will be enhanced sharply' gives SPRQ.", 30, "Preparation of professionals")
parts(27, ["and should shift the way", "are certainly very important,", "we think about politics", "the issues raised by feminists and multiculturalists"],
      ["RPQS", "RSPQ", "SPQR", "SQPR"], "D",
      "'The issues raised by feminists and multiculturalists are certainly very important, and should shift the way we think about politics' gives SQPR.", 25, "Issues raised by feminists and multiculturalists")
parts(28, ["by which the genetic material of a plant is altered,", "pests and enhance its nutritional value", "perhaps to make it more resistant to", "genetic modification (GM) is the science"],
      ["QRPS", "SPRQ", "RSPQ", "RPQS"], "B",
      "'Genetic modification (GM) is the science by which the genetic material of a plant is altered, perhaps to make it more resistant to pests and enhance its nutritional value' gives SPRQ.", 25, "Genetic modification of plants")
parts(29, ["a much wider array of perspectives", "the editors of the present work", "the history of social reforms from", "argue the need to understand"],
      ["QSRP", "QPRS", "RSQP", "SQRP"], "A",
      "'The editors of the present work argue the need to understand the history of social reforms from a much wider array of perspectives' gives QSRP.", 25, "Editors on social reform history")
parts(30, ["for which she fought till the end", "as a champion of women's rights,", "Pandita Ramabai was truly remarkable", "as a pioneer in women's education and"],
      ["SRQP", "QPRS", "RSQP", "PQRS"], "C",
      "'Pandita Ramabai was truly remarkable as a pioneer in women's education and as a champion of women's rights, for which she fought till the end' gives RSQP.", 25, "Pandita Ramabai")

# Spotting errors Q31-40
err(31, ["Our greatest glory is", "not in never falling but in", "raising every time we fall."], "C", "Word Form and Confusables",
    "'Raise' needs an object; the intended verb is 'rise', so it should read 'rising every time we fall'.", 20, "raising and rising")
err(32, ["Rahim was one of that", "selected for", "the award."], "A", "Word Form and Confusables",
    "After 'one of' a plural form is needed: 'one of those selected for the award'.", 20, "one of that and one of those")
err(33, ["Sujini has met her old friend", "Guru before she shifted", "to Hyderabad two years ago."], "A", "Tenses",
    "'Two years ago' marks a completed past action, so the present perfect 'has met' is wrong; it should be 'met' or 'had met'.", 25, "Present perfect with a past time marker")
err(34, ["This monument happens", "to be one of the old monument", "in the city."], "B", "Subject-Verb Agreement",
    "'One of the' must be followed by a plural noun: 'one of the old monuments'.", 20, "one of the with a singular noun")
err(35, ["Amit told to Divya", "that he would come", "with a reward for her."], "A", "Word Form and Confusables",
    "'Tell' takes the listener directly as its object: 'Amit told Divya'. 'Told to' is wrong ('said to' is correct).", 20, "told to")
err(36, ["If you have asked me", "for the truth I would have told", "you at that time."], "A", "Tenses",
    "A third-conditional sentence needs the past perfect in the if-clause: 'If you had asked me'.", 25, "Third conditional")
err(37, ["If I will be the millionaire", "I would eradicate", "poverty from the country."], "A", "Tenses",
    "The result clause 'I would eradicate' calls for the unreal past in the if-clause: 'If I were a millionaire'.", 25, "Second conditional")
err(38, ["A bird in hand", "is better than", "two in the bush."], "D", "Articles",
    "The proverb is correct as it stands.", 10, "Correct proverb")
err(39, ["The opportunity to attain foundational literacy", "and pursue a honest livelihood", "must be viewed as basic right of every citizen."], "C", "Articles",
    "Part (b) needs 'an honest' (silent h) and part (c) needs an article too: 'as a basic right'. So two underlined parts contain an error.", 30, "Missing and wrong articles")
W(39, "Two underlined parts are wrong: (b) 'a honest' should be 'an honest' and (c) 'as basic right' needs an article ('as a basic right'). Proposed fix: change (b) to 'and pursue an honest livelihood', leaving (c) as the only error, key (c).")
err(40, ["Though there is progress", "for different directions,", "why is there no brotherhood?"], "B", "Word Form and Confusables",
    "Progress is made 'in' different directions, not 'for' them.", 25, "Preposition after progress")

# Idioms and phrases Q41-50
idm(41, "A queer fish", ["A strange person", "A good person", "An unlucky person", "A lucky person"], "A",
    "A 'queer fish' is an odd or eccentric person.", 20, "Queer fish")
idm(42, "Eat like a bird", ["Eat very quickly", "Eat a lot", "Eat continuously", "Eat very little"], "D",
    "To 'eat like a bird' is to eat very little.", 10, "Eat like a bird")
idm(43, "Lock horns", ["Be like a bull", "Argue about something", "Agree with someone", "Think about the horns"], "B",
    "To 'lock horns' is to get into a conflict or argument with someone.", 15, "Lock horns")
idm(44, "Early bird", ["Low flying", "Latest", "Ancient avian", "First arrival"], "D",
    "An 'early bird' is a person who arrives or gets up early, i.e. the first arrival.", 15, "Early bird")
idm(45, "Be in the pink", ["To be very healthy", "To be very colourful", "To be very sad", "To be very rich"], "A",
    "To be 'in the pink' is to be in excellent health.", 15, "In the pink")
idm(46, "Be in the running", ["In a very bad state to speak", "In a powerful position", "In a good position to win", "In a losing position"], "C",
    "To be 'in the running' is to have a real chance of winning.", 15, "In the running")
idm(47, "A sea change", ["Change in the sea tides", "A complete change", "Change like sea", "Changed sea with pollution"], "B",
    "A 'sea change' is a profound or complete transformation.", 20, "Sea change")
idm(48, "A pearl of wisdom", ["An important event in one's life", "An important person of wisdom", "An important piece of advice", "An important thing in one's life"], "C",
    "A 'pearl of wisdom' is a wise or valuable piece of advice.", 20, "Pearl of wisdom")
idm(49, "Be in seventh heaven", ["To be extremely sorry", "To be extremely wise", "To be extremely sad", "To be extremely happy"], "D",
    "To be in 'seventh heaven' is to be extremely happy.", 10, "Seventh heaven")
idm(50, "Be in the red", ["To owe money to a bank", "To get money from one's family", "To be in danger of being caught", "To be in favour of needy people"], "A",
    "To be 'in the red' is to be in debt, with a negative balance.", 20, "In the red")
