from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part A English, Q1-20 (publisher solved-paper reprint, English)
ERR = "Directions: Each item has a sentence with three underlined parts labelled (a), (b) and (c). Find whether there is any error in an underlined part. If there is no error, the answer is (d) No Error.\n\n"
IDM = "Directions: An idiom/phrase is given followed by four alternative meanings. Select the most appropriate meaning.\n\n"
IM = "Vocabulary > Idioms and Phrases > Idiom Meaning"
NE = "No Error"


def err(n, parts, key, sub, expl, diff=25, theme=""):
    sent = " ".join(f"__{p}__ ({c})" for p, c in zip(parts, "abc"))
    Q(n, ERR + sent, parts + [NE], key, f"Grammar and Usage > Spotting Errors > {sub}", diff, expl, theme=theme)


def idm(n, phrase, opts, key, expl, diff=25, theme=""):
    Q(n, IDM + phrase, opts, key, IM, diff, expl, theme=theme)


err(1, ["A company of five thousand soldiers", "having marched tirelessly for over five days", "have just moved into their cantonment"], "C", "Subject-Verb Agreement",
    "'A company' is a singular subject, so the verb and pronoun must be singular: 'has just moved into its cantonment'.\nAnswer: (c)", 25, "Collective noun with a plural verb")
err(2, ["Every person who believes in principles", "must stand up to fight", "for their convictions"], "C", "Word Form and Confusables",
    "'Every person' is singular, so the pronoun should be singular too: 'for his or her convictions'.\nAnswer: (c)", 30, "Singular 'every person' with plural 'their'")
err(3, ["The Olympic Games reflects", "the highest spirit of", "human endeavour and achievement"], "A", "Subject-Verb Agreement",
    "'Games' is plural here, so the verb is 'reflect'.\nAnswer: (a)", 20, "Plural subject 'Games' with 'reflects'")
err(4, ["The principal of the school", "stressed the need for discipline", "amongst the students"], "D", "Word Form and Confusables",
    "'Principal' (head of a school) is the right word, and 'amongst' is an accepted variant of 'among'. The sentence is correct.\nAnswer: (d)", 30, "Principal and amongst in a correct sentence")
F(4, "DP key (d) No Error differs from the printed reprint key (c); 'amongst' is standard usage and two other sources read the sentence as correct.")
err(5, ["Failure is the stepping stone to success;", "however, successive failures are not", "successive stepping stones to success"], "D", "Word Form and Confusables",
    "The sentence is balanced and grammatical: failure is a stepping stone, but repeated failures are not repeated stepping stones.\nAnswer: (d)", 30, "Correct contrast sentence")
F(5, "DP key (d) No Error differs from the printed reprint key (c); the sentence reads as correct.")
err(6, ["India's strengths are", "its diversity of culture and", "the spirit of tolerance in it's people"], "C", "Word Form and Confusables",
    "'it's' means 'it is'. The possessive is 'its people'.\nAnswer: (c)", 15, "its and it's")
err(7, ["Once considered ninth planet of the solar system", "Pluto is today listed as the", "largest dwarf planet of the solar system"], "A", "Articles",
    "An ordinal adjective before a singular noun needs 'the': 'Once considered the ninth planet'.\nAnswer: (a)", 25, "Missing 'the' before an ordinal")
err(8, ["The greatest glory in life", "is to be able to realize ones dreams and ambitions", "without trampling on those of others"], "B", "Word Form and Confusables",
    "The possessive of 'one' is 'one's', so 'realize one's dreams'.\nAnswer: (b)", 20, "ones and one's")
err(9, ["To be able to manage one's", "anger is a reflection of an individual's", "psychological maturity"], "D", "Word Form and Confusables",
    "The sentence is grammatical: 'one's' and 'an individual's' are both correct possessives and the verb agrees with the infinitive subject.\nAnswer: (d)", 30, "Correct sentence with possessives")
F(9, "DP key (d) No Error differs from the printed reprint key (b); no error found in the sentence.")
err(10, ["A honest mistake", "is no more than that;", "just an honest mistake."], "A", "Articles",
    "'Honest' begins with a vowel sound, so the article is 'An honest mistake'.\nAnswer: (a)", 15, "a versus an before a silent h")

idm(11, "Counting your chickens",
    ["confident of success", "being careful about spending money", "getting scared because of danger", "greedily accumulating wealth"], "A",
    "The idiom 'counting your chickens (before they hatch)' means assuming success before it is certain, so 'confident of success' is the closest.\nAnswer: (a)", 35, "Counting your chickens")
idm(12, "The icing on the cake",
    ["baked food that is delicate and delicious with a topping", "extra benefit over and above an already good deal", "more than what is needed", "getting what you asked for"], "B",
    "'The icing on the cake' is an extra pleasant thing added to something already good.\nAnswer: (b)", 20, "The icing on the cake")
idm(13, "A stitch in time",
    ["making an effort to succeed", "tailoring one's efforts efficiently", "inability to take timely decision", "timely action that prevents a negative outcome"], "D",
    "'A stitch in time (saves nine)' means acting promptly stops a small problem growing.\nAnswer: (d)", 15, "A stitch in time")
idm(14, "At sixes and sevens",
    ["on top of the situation", "state of denial", "state of total confusion.", "well-planned and prepared"], "C",
    "'At sixes and sevens' describes a state of confusion or disorder.\nAnswer: (c)", 25, "At sixes and sevens")
idm(15, "Talking twenty to the dozen",
    ["talking hurriedly and rapidly", "talking too much", "talking without making sense", "talking out of turn"], "A",
    "'Talking twenty to the dozen' means talking very fast and without pause.\nAnswer: (a)", 35, "Twenty to the dozen")
idm(16, "Under the weather",
    ["walking in the rain", "controlled by the elements.", "browbeaten by the heat", "unwell"], "D",
    "'Under the weather' means slightly ill.\nAnswer: (d)", 15, "Under the weather")
idm(17, "To sit on the fence",
    ["to act promptly", "to be lazy", "to be undecided", "to sit without doing anything"], "C",
    "'To sit on the fence' means to avoid taking sides, i.e. to stay undecided.\nAnswer: (c)", 20, "Sit on the fence")
idm(18, "Once in a blue moon",
    ["romantic moment", "occasionally", "rarely", "often"], "C",
    "'Once in a blue moon' means very rarely. 'Occasionally' is too frequent.\nAnswer: (c)", 20, "Once in a blue moon")
idm(19, "Through thick and thin",
    ["in genuine friendship", "through the best of everything", "among people both fat and slim", "through difficult times"], "D",
    "'Through thick and thin' means through good times and bad, with 'difficult times' the nearest option because it names the hard part of the phrase.\nAnswer: (d)", 30, "Through thick and thin")
idm(20, "Like chalk and cheese",
    ["very different from each other", "without any blemish", "pure white in colour", "very like each other"], "A",
    "'Like chalk and cheese' describes two things that are completely different.\nAnswer: (a)", 25, "Chalk and cheese")
