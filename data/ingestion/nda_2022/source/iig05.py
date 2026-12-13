from qfmt import Q, P, F, W

# NDA II 2022 GAT, Set A (DFRG-U-TAG), Part B General Knowledge, Q140-150 (English pages 41-43, odd)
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


g(140, "Which one of the following areas was acquired by the British under the Treaty of Deogaon, 1803?",
  ["Cuttack", "Murshidabad", "Surat", "Calicut"], "A", MH + "European Expansion & Company Rule", 25,
  "By the Treaty of Deogaon (December 1803) after the Second Anglo-Maratha War, Raghuji Bhonsle of Nagpur ceded Cuttack (Odisha) and the Balasore region to the British.", "Treaty of Deogaon")
g(141, "Consider the following statements:\n\n1. Maharashtra State has the maximum share of national highways (length in kilometres).\n2. The nature of terrain and the level of economic development is one of the reasons for the maximum share of national highways in Maharashtra.\n\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", IG + "Transport & Connectivity", 35,
  "Ministry data show Maharashtra has the longest national highway network (17,757 km, about 13.4 percent of the total, as at March 2019), ahead of Uttar Pradesh and Rajasthan. Its large area, varied terrain and high level of economic development are reasonable factors behind this, so both statements are taken as correct.", "Maharashtra and national highways", S2)
g(142, "The activities or services focussed on creation, rearrangement and interpretation of new and existing ideas are referred to as",
  ["quaternary activities", "quinary activities", "tertiary activities", "secondary activities"], "A", HG + "Economic Geography", 25,
  "Quaternary activities deal with the collection, creation, rearrangement and interpretation of information and ideas, such as research and data processing; quinary activities are the top-level decision-making roles.", "Quaternary activities")
g(143, "Consider the following statements about 'Ude Desh ka Aam Nagrik (UDAN)' scheme:\n\n1. It is an innovative scheme to develop the regional aviation market.\n2. It creates affordability yet economically viable and profitable flight on regional routes.\n\nWhich of the statements given above is/are correct?",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", CA + "Economy & Finance > Infrastructure & Connectivity".replace("Current Affairs > ", ""), 20,
  "UDAN, the regional connectivity scheme launched in 2016, aims to develop the regional aviation market by making flights affordable while keeping routes economically viable for airlines, so both statements are correct.", "UDAN scheme", S2)
g(144, "Consider the following statements:\n\n1. The Sharavati river creates Jog Falls.\n2. The Brahmani river is formed by the confluence of the Kosi and Sankh rivers.\n3. The Tamraparni is a river of Tirunelveli district of Tamil Nadu.\n\nHow many of the above statements is/are correct?",
  ["1", "2", "3", "None"], "B", IG + "Indian Drainage", 35,
  "Jog Falls is formed by the Sharavati river in Karnataka (statement 1 is correct). The Brahmani is formed by the Sankh and the South Koel, not the Kosi (statement 2 is wrong). The Tamraparni flows through Tirunelveli district (statement 3 is correct). So two statements are correct.", "Rivers and waterfalls", SC)
g(145, "SONAR is a device that is used to measure the distance of underwater objects by a ship. Which of the following types of waves does it use for this purpose?",
  ["Infrasonic waves", "Sound waves in audible range for human beings", "Ultrasonic waves", "All of the above"], "C", PH + "Waves, Acoustics & Electromagnetic Spectrum", 15,
  "SONAR sends ultrasonic pulses, which travel in narrow beams, and times the echo to find distance.", "Waves used in SONAR")
g(146, "Which one of the following statements about the speed of sound waves is not correct?",
  ["The speed of sound waves in steel is higher than that in water.", "The speed of sound waves in air decreases with increase in temperature.", "The speed of sound waves in air increases with increase in temperature.", "The speed of sound waves in water is higher than that in air."], "B",
  PH + "Waves, Acoustics & Electromagnetic Spectrum", 20,
  "Sound travels fastest in solids and faster in liquids than gases, and in air its speed rises with temperature. So the statement that speed decreases with temperature is the incorrect one.", "Speed of sound")
g(147, "The part of the human ear that converts the pressure variations associated with audible sound waves to electrical signals is",
  ["auditory nerve", "cochlea", "eardrum", "eustachian tube"], "B", BI + "Human Anatomy & Systemic Physiology", 25,
  "The cochlea in the inner ear turns pressure variations into electrical impulses that the auditory nerve then carries to the brain.", "Cochlea")
g(148, "Which one of the following metals is most commonly used for making filament of incandescent electric bulbs?",
  ["Aluminium", "Silver", "Copper", "Tungsten"], "D", CH + "Metals, Non-Metals & Metallurgy", 10,
  "Tungsten has a very high melting point (about 3400 °C) and a low vapour pressure, so it can glow white-hot without melting.", "Bulb filament metal")
g(149, "A bullet of mass 10 g is horizontally fired with velocity 300 m s⁻¹ from a pistol of mass 1 kg. What is the recoil velocity of the pistol?",
  ["0.3 m s⁻¹", "3 m s⁻¹", "-3 m s⁻¹", "-0.3 m s⁻¹"], "C", PH + "Classical Mechanics, Motion & Gravitation", 25,
  "By conservation of momentum, 0.01 kg × 300 m/s + 1 kg × V = 0, so V = -3 m/s; the negative sign shows the pistol recoils opposite to the bullet.", "Recoil velocity of a pistol")
g(150, "A microphone converts",
  ["electrical signals to sound waves", "sound waves to electrical signals", "microwaves to sound waves", "sound waves to microwaves"], "B", PH + "Waves, Acoustics & Electromagnetic Spectrum", 10,
  "A microphone changes the pressure variations of sound waves into electrical signals; a loudspeaker does the reverse.", "Function of a microphone")
