from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part A English, Q21-40 (publisher solved-paper reprint, English)
ANT = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is opposite in meaning to the underlined word.\n\n"
PARTS = "Directions: The parts of the sentence have been jumbled and labelled P, Q, R and S. Re-arrange the parts to form a meaningful sentence.\n\n"
ANA = "Vocabulary > Antonyms > Contextual Meaning"
SP = "Sentence Organisation > Ordering of Sentence Parts > Sentence Parts"
ORD = "Ordering/Sequence"


def ant(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, ANT + sent, opts, key, ANA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


def parts(n, ps, opts, key, expl, diff=25, th=""):
    stem = PARTS + "\n".join(f"{c}: {p}" for c, p in zip("PQRS", ps)) + "\n\nThe correct sequence should be:"
    Q(n, stem, opts, key, SP, diff, expl + "\nAnswer: (" + key.lower() + ")", pattern=ORD, theme=th)


parts(21, ["but perhaps the best way is to agree", "there are many ways of dealing", "with them without excessive argumentation", "with intransigent customers"],
      ["QPRS", "QSPR", "PSQR", "RSQP"], "B",
      "'There are many ways of dealing with intransigent customers but perhaps the best way is to agree with them without excessive argumentation' gives QSPR.", 25, "Dealing with customers, then the best way")
parts(22, ["in the years following", "India achieved remarkable economic development", "liberalization in the year 1991", "the landmark reforms inaugurated via"],
      ["PQRS", "PRSQ", "SPRQ", "QPSR"], "D",
      "'India achieved remarkable economic development in the years following the landmark reforms inaugurated via liberalization in the year 1991' gives QPSR.", 30, "Development after the 1991 reforms")
parts(23, ["was the victory secured by the women's hockey team", "in the arena of sport, perhaps", "against Australia in the Tokyo Olympics", "the greatest moment in Indian Olympic history"],
      ["SPQR", "QSPR", "RPQS", "QRPS"], "B",
      "'In the arena of sport, perhaps the greatest moment in Indian Olympic history was the victory secured by the women's hockey team against Australia in the Tokyo Olympics' gives QSPR.", 30, "Greatest moment in Olympic history")
parts(24, ["in terms of GDP and GNP", "for gauging the success of a nation", "which are the two major determinants", "economic progress is determined"],
      ["SQRP", "RPQS", "SPRQ", "QRPS"], "C",
      "'Economic progress is determined in terms of GDP and GNP which are the two major determinants for gauging the success of a nation' gives SPRQ.", 30, "Economic progress measured by GDP and GNP")
parts(25, ["with the aplomb of a stage artist", "that they are not men of straw", "they can twist and shake their wobbly heads", "mesmerizing the gullible into believing"],
      ["PRQS", "RPSQ", "SPQR", "QRPS"], "B",
      "'They can twist and shake their wobbly heads with the aplomb of a stage artist, mesmerizing the gullible into believing that they are not men of straw' gives RPSQ.", 35, "Stage artist and the gullible")
parts(26, ["of its rain-soaked verdure", "and on the other there are", "on the one hand there is the immense beauty", "the artifacts of its visible modernity"],
      ["PRQS", "QRSP", "SPQR", "RPQS"], "D",
      "'On the one hand there is the immense beauty of its rain-soaked verdure and on the other there are the artifacts of its visible modernity' gives RPQS.", 25, "On the one hand, on the other")
parts(27, ["are often rooted", "the causes", "of extreme poverty", "in the inequalities of social systems"],
      ["QRPS", "QRSP", "SRQP", "SRPQ"], "A",
      "'The causes of extreme poverty are often rooted in the inequalities of social systems' gives QRPS.", 20, "Causes of poverty")
parts(28, ["a person by the way", "he behaves and", "you must judge", "not by the way he looks"],
      ["RPQS", "QRPS", "RSQP", "QPSR"], "A",
      "'You must judge a person by the way he behaves and not by the way he looks' gives RPQS.", 20, "Judge by behaviour")
parts(29, ["to the greatest number of people", "that causes the least discomfort", "whenever in doubt", "always opt for the option"],
      ["RQPS", "QRSP", "RSQP", "QPSR"], "C",
      "'Whenever in doubt, always opt for the option that causes the least discomfort to the greatest number of people' gives RSQP.", 25, "Whenever in doubt")
parts(30, ["brought by bad times", "against the despondency", "our greatest defence", "faith and belief are"],
      ["RQPS", "SRQP", "RSQP", "QPRS"], "B",
      "'Faith and belief are our greatest defence against the despondency brought by bad times' gives SRQP.", 20, "Faith and belief as defence")

ant(31, "He is essentially a __crude__ person.", ["coarse", "refined", "eager", "balanced"], "B",
    "Crude means rough or unrefined, so refined is the opposite.", 10, "Crude")
ant(32, "His __confidence__ is high.", ["diffidence", "eagerness", "steadfastness", "endurance"], "A",
    "Confidence is belief in oneself; diffidence is the lack of it.", 15, "Confidence")
ant(33, "His __integrity__ is noticed.", ["skillfulness", "ability", "dependability", "dishonesty"], "D",
    "Integrity means honesty and strong moral principles; dishonesty is the opposite.", 15, "Integrity")
ant(34, "She is a __benevolent__ individual.", ["clever", "muddled", "malevolent", "ambivalent"], "C",
    "Benevolent means kind and well-meaning; malevolent means wishing harm.", 10, "Benevolent")
ant(35, "His __sartorial__ manner is judged.", ["unstylish", "uncompromising", "common", "crude"], "A",
    "Sartorial relates to clothing and dress style; unstylish is the opposite of stylish dress.", 40, "Sartorial")
ant(36, "This piece of art is __authentic__.", ["genuine", "expensive", "rare", "fake"], "D",
    "Authentic means genuine; fake is the opposite.", 10, "Authentic")
ant(37, "The __deluge__ affected the population.", ["cloudburst", "drought", "deforestation", "drizzle"], "B",
    "A deluge is a great flood; drought is its opposite, a shortage of water. A drizzle is light rain, not the opposite of a flood.", 30, "Deluge")
ant(38, "His __dedication__ is known to all.", ["clarity", "hostility", "apathy", "anger"], "C",
    "Dedication is committed effort and interest; apathy is lack of interest.", 20, "Dedication")
ant(39, "His __perspicacity__ was remarkable.", ["smartness", "dullness", "dedication", "deviousness"], "B",
    "Perspicacity means sharp insight; dullness is the opposite.", 35, "Perspicacity")
ant(40, "He has a __penchant__ for spicy food.", ["tendency", "affinity", "fear", "dislike"], "D",
    "Penchant means a strong liking; dislike is the opposite.", 25, "Penchant")
