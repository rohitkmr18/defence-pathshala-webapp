from qfmt import Q, P, F

# NDA II 2023 General Ability Test, Set A (DFTK-F-TAG), Part A English, Q1-50 (booklet pages 2-9)
FIB = "Directions: In this section, each of the following sentences has a blank space and is followed by four words. Select the word you consider most appropriate to fill in the blank space.\n\n"
ERR = "Directions: Each item has a sentence with three underlined parts labelled (a), (b) and (c). Find whether there is any error in an underlined part. If there is no error, the answer is (d) No Error.\n\n"
SYN = "Directions: Each item consists of a sentence with an underlined word followed by four words. Select the option that is nearest in meaning to the underlined word.\n\n"
ANT = "Directions: Each item consists of a sentence with an underlined word followed by four words. Select the option that is opposite in meaning to the underlined word.\n\n"
PAIR = "Directions: A pair of similar sounding words is provided. Select the option that most appropriately describes the meaning of both the words.\n\n"
FB = "Grammar and Usage > Fill in the Blanks > Vocabulary in Context"
SPA = "Vocabulary > Synonyms > Contextual Meaning"
ANA = "Vocabulary > Antonyms > Contextual Meaning"
PW = "Vocabulary > Synonyms > Word Meaning"
RC = "Reading Comprehension > Comprehension Passages > "
NE = "No Error"


def fib(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, FIB + sent, opts, key, FB, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


fib(1, "As the Southwest monsoon __________ through most of July, flash floods caused by the waters of the Narmada hit Jabalpur town.",
    ["lashed", "flourished", "occupied", "dried"], "A", "A monsoon 'lashes' a region with heavy rain, which explains the flash floods.", 20, "Monsoon lashed")
fib(2, "Given the scale of the challenges that __________ us today, our company proposes more viable plans for sustainability.",
    ["supports", "conflict", "confronts", "convince"], "C", "The sense needed is 'challenges that confront us'. Of the options, only 'confronts' means 'face', so it is the intended word.\nAnswer: (c)", 30, "Challenges that confront")
fib(3, "It is a really tough course, I am just worried that I won't be able to go the __________.",
    ["way", "distance", "far", "route"], "B", "'Go the distance' is the idiom for lasting to the end.", 20, "Go the distance")
fib(4, "The __________ of the advancement made in agricultural productivity in India has been remarkable.",
    ["extent", "context", "distance", "syntax"], "A", "'The extent of the advancement' means how far it has gone.", 15, "Extent of advancement")
fib(5, "This essay __________ and examines various systems for water appropriation and agricultural practices adapted by society in the arid conditions of Rajasthan.",
    ["confuses", "enhances", "controls", "explores"], "D", "'Explores and examines' pair naturally as what an essay does.", 10, "Essay explores")
fib(6, "India has been able to successfully __________ its population through family planning programmes.",
    ["sterilise", "stabilise", "stratify", "establish"], "B", "Family planning helps stabilise a population.", 15, "Stabilise population")
fib(7, "Adolescence is the __________ wherein a child enters adulthood.",
    ["threshold", "position", "condition", "period"], "D", "Adolescence is a period of life; 'wherein' fits 'period' best.", 25, "Adolescence as a period")
fib(8, "The British who ruled India for 200 years were here to __________ India's natural resources.",
    ["spoil", "implore", "exploit", "drill"], "C", "Colonial rulers came to exploit natural resources.", 10, "Exploit resources")
fib(9, "Endangered species have a fifty per cent or greater probability of __________ within five years or two generations whichever is longer.",
    ["distinction", "extinction", "complication", "completion"], "B", "The probability described is of extinction.", 10, "Extinction")
fib(10, "The first law of thermodynamics states that whereas energy can be __________ from one form into another, it cannot be created or destroyed.",
    ["reduced", "induced", "performed", "transformed"], "D", "Energy is transformed from one form into another.", 10, "Energy transformed")
F(2, "'Confronts' does not agree in number with plural 'challenges', but it is the only option with the right meaning")
F(7, "'Threshold' and 'period' both fit loosely; DP picks 'period' because of 'wherein'")


def err(n, parts, key, expl, diff=20, th="", sub="Word Form and Confusables"):
    sent = " ".join(f"__{p}__ ({c})" for p, c in zip(parts, "abc"))
    Q(n, ERR + sent, parts + [NE], key, f"Grammar and Usage > Spotting Errors > {sub}", diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


err(11, ["Bread, butter and", "jam common breakfast items", "that are consumed by many households."], "B",
    "The verb is missing: 'jam are common breakfast items'.", 20, "Missing verb", "Subject-Verb Agreement")
err(12, ["Ten thousand dollars is", "the prize money being offered", "by the game show hosts."], "D",
    "The sentence is correct: a sum of money takes a singular verb.", 20, "Sum of money as singular", "Subject-Verb Agreement")
err(13, ["Three hundred and sixty five", "create up the number of days", "in a calendar year."], "B",
    "The phrasal verb is 'make up', not 'create up'.", 20, "Make up the number", "Word Form and Confusables")
err(14, ["The process of removing", "wool from the body of", "an animal is called sharing."], "C",
    "Removing wool is 'shearing', not 'sharing'.", 20, "Shearing and sharing", "Word Form and Confusables")
err(15, ["Many people came", "from faraway places to prayed", "at the temple on the auspicious day."], "B",
    "After 'to' the base form is needed: 'to pray'.", 10, "Infinitive after 'to'", "Tenses")
err(16, ["After reading foreword of", "the book on environmental issues in India,", "I decided to meet its author."], "A",
    "A definite article is needed: 'After reading the foreword of'.", 25, "Missing article before 'foreword'", "Articles")
err(17, ["The guidance from the mentors", "and teachers facilitated the", "smooth conduct of elections to the Students' council."], "D",
    "The sentence is correct.", 20, "Correct sentence", "Word Form and Confusables")
err(18, ["The Principal of our school", "felicitated the students in", "the prize distribution ceremony."], "D",
    "The sentence is correct: 'felicitated' (honoured) is used rightly.", 25, "Felicitated", "Word Form and Confusables")
err(19, ["If you were to", "come to Chennai to settle down", "it will be the best possible decision."], "C",
    "'If you were to' is a hypothetical, so the result clause needs 'would': 'it would be the best possible decision'.", 20, "Hypothetical conditional", "Tenses")
err(20, ["They had promised to delivered", "the bags before mid-March", "to enable us to inaugurate the shop."], "A",
    "After 'to' the base form is needed: 'to deliver'.", 10, "Infinitive after 'to'", "Tenses")
F(16, "Some keys treat this as 'No Error'; DP reads the missing 'the' before 'foreword' as the error")
F(18, "'Felicitated the students' may be read as an error by some; DP treats the sentence as correct")


def syn(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, SYN + sent, opts, key, SPA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def ant(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, ANT + sent, opts, key, ANA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


syn(21, "He is always __captious__.", ["worried", "passionate", "faultfinding", "jovial"], "C", "Captious means fond of finding fault.", 20, "Captious")
syn(22, "Geomorphologists __ascertain__ several wonderful facts about our earth.", ["verify", "invert", "increase", "omit"], "A", "To ascertain is to find out for certain; verify is the closest.", 15, "Ascertain")
syn(23, "The Colonel ordered the Soldiers to meet him in the __commissary__.", ["office", "field", "playground", "canteen"], "D", "A commissary is a store or canteen supplying food to soldiers.", 25, "Commissary")
syn(24, "The doctor __dismembered__ the patient's finger first and then cured the ailment.", ["stitched", "dissected", "plastered", "splintered"], "B", "To dismember is to cut apart; dissected is the closest.", 25, "Dismembered")
syn(25, "Mr. Kumar works as a __bursar__ in the sports academy.", ["secretary", "accountant", "coach", "trainer"], "B", "A bursar manages the finances of an institution; accountant is the match.", 25, "Bursar")
syn(26, "His intentions are __insidious__.", ["pious", "inadvertent", "deceitful", "naive"], "C", "Insidious means harmful in a stealthy, deceitful way.", 20, "Insidious")
syn(27, "Respect for other human beings is __intrinsic__ to the teachings of all religions.", ["inconsistent", "peripheral", "inherent", "existential"], "C", "Intrinsic means belonging naturally; inherent is the match.", 15, "Intrinsic")
syn(28, "He completed the __onerous__ task with relative ease.", ["smooth", "complex", "risky", "wearying"], "D", "Onerous means burdensome and tiring; wearying is the nearest of the options.", 30, "Onerous")
syn(29, "Alfred was a __potentate__ during the Middle Ages.", ["Monarch", "lenient", "liberal", "democrat"], "A", "A potentate is a powerful ruler; monarch is the match.", 25, "Potentate")
syn(30, "I abandoned the task due to __indolence__.", ["difficulty", "laziness", "ugliness", "helplessness"], "B", "Indolence means laziness.", 10, "Indolence")
F(28, "'Complex' and 'wearying' are both plausible for 'onerous'; DP picks 'wearying' (burdensome)")


def pair(n, pr, opts, key, expl, diff=25, th=""):
    Q(n, PAIR + pr, opts, key, PW, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


pair(31, "'Principal' and 'Principle'", [
    "'Principal' means belief system, and 'principle' means head of an educational institution",
    "'Principal' means head of an educational institution, and 'principle' means original sum on which interest is charged",
    "'Principle' means moral rule, and 'principal' means head of an educational institution",
    "'Principal' means original sum on which interest is charged, and 'principle' means head of an educational institution"], "C",
    "A principal heads an institution (or is the original sum); a principle is a moral rule or basic belief. Option (c) gives both correctly.", 20, "Principal and principle")
pair(32, "'Plane' and 'Plain'", [
    "'Plane' means a flat surface, and 'plain' means something that flies",
    "'Plane' means the flat surface, and 'plain' means not elaborate",
    "'Plane' means something that flies, and 'plain' means flat surface",
    "'Plane' means not elaborate, and 'plain' means flat surface"], "B",
    "A plane is a flat surface; plain means simple or not elaborate.", 20, "Plane and plain")
pair(33, "'Pail' and 'Pale'", [
    "'Pale' means inferior or unimpressive, and 'pail' means faded",
    "'Pale' means faded or light in shade, and 'pail' means inferior or unimpressive",
    "'Pale' means faded or light in shade, and 'pail' means a bucket",
    "'Pale' means a bucket, and 'pail' means inferior or unimpressive"], "C",
    "Pale means light in shade; a pail is a bucket.", 15, "Pail and pale")
pair(34, "'Metal' and 'Mettle'", [
    "'Metal' is a hard shiny material that is a good conductor, and 'mettle' means malleable metal",
    "'Metal' is a hard shiny material that is a good conductor, and 'mettle' means metallic substance",
    "'Metal' means mental resilience, and 'mettle' is a hard shiny material that is a good conductor",
    "'Metal' is a hard shiny material that is a good conductor, and 'mettle' means mental resilience"], "D",
    "Metal is the hard shiny material; mettle is spirit or resilience.", 20, "Metal and mettle")
pair(35, "'Hail' and 'Hale'", [
    "'Hail' means pellets of frozen rain, and 'hale' means wind storm",
    "'Hail' means pellets of frozen rain, and 'hale' means strong and healthy",
    "'Hail' means pellets of frozen rain, and 'hale' means to greet with enthusiastic approval",
    "'Hail' means strong and healthy, and 'hale' means pellets of frozen rain"], "B",
    "Hail is frozen rain; hale means strong and healthy.", 20, "Hail and hale")
pair(36, "'Conscious' and 'Conscience'", [
    "'Conscious' means sense of right and wrong, and 'conscience' means awareness about something",
    "'Conscious' means alert, and 'conscience' means presence of mind",
    "'Conscious' means intent, and 'conscience' means unprincipled action",
    "'Conscious' means aware, and 'conscience' means sense of right and wrong"], "D",
    "Conscious means aware; conscience is the inner sense of right and wrong.", 15, "Conscious and conscience")
pair(37, "'Dissent' and 'Descent'", [
    "'Dissent' means having ideas different from general beliefs or official position, and 'descent' means movement towards a lower place",
    "'Dissent' means having ideas different from general beliefs or official position, and 'descent' means being of acceptable standard",
    "'Dissent' means being of acceptable standard, and 'descent' means movement towards a lower place",
    "'Dissent' means being of acceptable standard, and 'descent' means ideas different from general beliefs or official position"], "A",
    "Dissent is disagreement with the official view; descent is a downward movement.", 20, "Dissent and descent")
pair(38, "'Devise' and 'Device'", [
    "'Device' means to determine, and 'devise' means a piece of equipment meant for accomplishing a specific task",
    "'Device' means finding a new way to do something, and 'devise' means to determine",
    "'Device' means a piece of equipment meant for accomplishing a specific task, and 'devise' means finding a new way to do something",
    "'Device' means finding a new way to do something, and 'devise' means a piece of equipment meant for accomplishing a specific task"], "C",
    "A device is a piece of equipment; to devise is to work out a new way of doing something.", 20, "Device and devise")
pair(39, "'Discrete' and 'Discreet'", [
    "'Discrete' means separate and distinct categories of objects, and 'discreet' means misuse of authority",
    "'Discrete' means separate and distinct categories of objects, and 'discreet' means maintaining confidentiality",
    "'Discrete' means being careful in what one says or does, and 'discreet' means separate and distinct categories of objects",
    "'Discrete' means misuse of authority, and 'discreet' means being careful in what one says or does"], "B",
    "Discrete means separate and distinct; discreet means careful and able to keep things confidential.", 25, "Discrete and discreet")
pair(40, "'Eminent' and 'Imminent'", [
    "'Eminent' means important and famous, and 'imminent' means something about to happen",
    "'Eminent' means something unpleasant about to happen, and 'imminent' means important and famous person",
    "'Eminent' means important and famous person, and 'imminent' means inherent or existing within",
    "'Eminent' means inherent or existing within, and 'imminent' means something about to happen"], "A",
    "Eminent means distinguished; imminent means about to happen.", 20, "Eminent and imminent")
F(31, "Option (c) states both meanings correctly, but it lists 'principle' first; DP keys (c)")

ant(41, "Many metals are __malleable__ in nature and property.", ["hard", "strong", "tender", "weak"], "A", "Malleable means easily hammered into shape; the opposite is hard.", 20, "Malleable")
ant(42, "To __neglect__ a warning is to invite danger.", ["disregard", "ignore", "regard", "overlook"], "C", "Neglect means to pay no heed; the opposite is regard.", 10, "Neglect")
ant(43, "His __ostentatious__ behaviour surprised everyone.", ["tawdry", "modest", "gaudy", "apparent"], "B", "Ostentatious means showy; the opposite is modest.", 15, "Ostentatious")
ant(44, "The experience of Covid Pandemic was __excruciating__ for much of the population.", ["gnawing", "grueling", "harrowing", "mild"], "D", "Excruciating means intensely painful; the opposite is mild.", 15, "Excruciating")
ant(45, "A trip to the hills was __refreshing__.", ["conniving", "wearying", "revivifying", "rejuvenating"], "B", "Refreshing means restoring energy; the opposite is wearying.", 15, "Refreshing")

P("ii23g_rc", "Self-interest and the use of renewable resources", """Directions: Carefully read the given passage and answer the questions that follow. You are required to select your answers solely based on the contents of the passage and the opinion of the author only.

People by and large are concerned with and pursue self-interest. They are unlikely to be motivated to use renewable resources in a prudent and sustainable fashion. They are unlikely to be motivated under the following conditions: if their resource catchments are vast, so that degradation of any particular portion affects them very little; or if they have open before them possibilities of substitution as any one resource element is depleted; or if their control over the resource base is tenuous, so that others may, at any time, deplete a resource they value, even if they use it in a restrained fashion. Indeed, exhaustive use is highly likely when any one of these three conditions obtains. It is only when people perceive their resource catchments as limited, possibilities of substitution of exhausted resource elements as not readily feasible, and their own control over the resource base as secure, will they be motivated to use the resources in a prudent fashion. People, rooted in a locality, and retaining control over their resource base are most likely to fulfil all three prerequisites for sustainable resource use; and therefore to behave in ways conducive to the conservation of biodiversity within their localities.""")

LS = "Linked Item Set"
Q(46, "Why, according to the writer can't people be motivated to use a resource prudently?\n\n1. They feel that others may overuse the resource\n2. It is possible to substitute the resource\n3. Abundance of the resource availability\n\nSelect the correct answer using the code given below:",
  ["1 only", "2 only", "2 and 3 only", "1, 2 and 3"], "D", RC + "Factual Detail", 25,
  "The passage names three conditions: others may deplete the resource (tenuous control), substitution is possible, and the catchment is vast (abundance). All three hold.\nAnswer: (d)",
  passage="ii23g_rc", pattern=LS, theme="Three demotivating conditions")
Q(47, "When do people use resources exhaustively?", ["When the substitution of resource is felicitated by NGOs", "When the resource is about to expand", "When the resources use has little impact", "When they desire desperately for sustainable development"],
  "C", RC + "Factual Detail", 25,
  "Exhaustive use is likely when the catchment is vast, so degradation of any portion affects people very little, i.e. use has little impact on them.\nAnswer: (c)",
  passage="ii23g_rc", pattern=LS, theme="Exhaustive use")
Q(48, "The self-interest of people affects the use of renewable resources", ["positively", "erratically", "affirmatively", "indifferently"], "B", RC + "Inference", 40,
  "The passage says self-interest makes prudent use unlikely, and that use depends on conditions: with vast catchments, substitutes or tenuous control, use is exhaustive, otherwise prudent. Of the options, 'erratically' fits this uneven effect best; 'positively' and 'affirmatively' are ruled out.\nAnswer: (b)",
  passage="ii23g_rc", pattern=LS, theme="Effect of self-interest")
Q(49, "People rooted in a locality", ["cause harm to available resources", "generate resources", "believe in conservation and reproduction of resources", "consume resources freely"], "C", RC + "Inference", 20,
  "Rooted people keep control and see limits, so they are most likely to behave in ways that conserve their resources.\nAnswer: (c)",
  passage="ii23g_rc", pattern=LS, theme="Rooted people")
Q(50, "Which among the following is closest in meaning with the word 'deplete'?", ["exhaust", "complete", "replete", "desperate"], "A", RC + "Vocabulary in Context", 10,
  "To deplete is to use up; exhaust is the closest.\nAnswer: (a)",
  passage="ii23g_rc", pattern=LS, theme="Deplete")
F(48, "No option says 'adversely'; DP keys 'erratically' as the best fit from the passage, check against the official key")
