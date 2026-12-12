from qfmt import Q, P, F, W

# NDA I 2022 General Ability Test, Part A English, Q41-50 synonyms (publisher solved-paper reprint, English)
SYN = "Directions: Each item consists of a sentence with an underlined word followed by four options. Select the option that is nearest in meaning to the underlined word.\n\n"
SPA = "Vocabulary > Synonyms > Contextual Meaning"


def syn(n, sent, opts, key, expl, diff=20, th=""):
    Q(n, SYN + sent, opts, key, SPA, diff, expl + "\nAnswer: (" + key.lower() + ")", theme=th)


syn(41, "After a good meal, it is important to pay a __compliment__ to the chef.", ["tip", "praise", "admonish", "revile"], "B",
    "A compliment is an expression of praise or admiration. Admonish and revile are negative.", 10, "Compliment")
syn(42, "His work is __laudable__.", ["praiseworthy", "laughable", "bold", "loud"], "A",
    "Laudable means deserving praise, so praiseworthy is the match.", 15, "Laudable")
syn(43, "Raj is a __competent__ carpenter.", ["capable", "exceptional", "inadept", "clumsy"], "A",
    "Competent means having the ability to do something well; capable is the match.", 10, "Competent")
syn(44, "He is __diligent__ in submitting assignments.", ["dilly-dallying", "procrastinating", "intelligent", "conscientious"], "D",
    "Diligent means careful and hard-working; conscientious is the closest. Dilly-dallying and procrastinating are opposites.", 25, "Diligent")
syn(45, "He appears to be __reticent__.", ["expansive", "jolly", "silent", "withdrawn"], "D",
    "Reticent means reserved and slow to reveal thoughts or feelings; withdrawn is the closest. 'Silent' only describes not speaking, not the reserved temperament.", 40, "Reticent")
F(45, "'Silent' is also close to 'reticent'; DP follows the printed key (d) withdrawn")
syn(46, "He is always __jovial__.", ["cheerful", "callous", "garrulous", "credulous"], "A",
    "Jovial means cheerful and good-humoured.", 10, "Jovial")
syn(47, "Mohan remains __morose__ these days.", ["introspective", "generous", "chirpy", "sullen"], "D",
    "Morose means gloomy and ill-tempered; sullen is the match. Chirpy is the opposite.", 25, "Morose")
syn(48, "He was a __reluctant__ learner.", ["enthusiastic", "eager", "unwilling", "fearful"], "C",
    "Reluctant means unwilling or hesitant to do something.", 10, "Reluctant")
syn(49, "Amit is __optimistic__ about the prospects of his investments.", ["pessimistic", "uncaring", "carefree", "sanguine"], "D",
    "Optimistic means hopeful and confident about the future; sanguine is a close synonym.", 30, "Optimistic")
syn(50, "Sachin is very __cooperative__ by nature.", ["complaisant", "covert", "complacent", "conniving"], "A",
    "Cooperative means willing to help and agree; complaisant means eager to please and go along with others.", 40, "Cooperative")
