from qfmt import Q, P, F, W

# NDA II 2022 Mathematics, Set A (DFRG-S-MTH), English pages, Q111-120
LS = "Linked Item Set"
PRB = "Probability > Classical Probability > Events and Sample Space"
DSP = "Statistics > Measures of Dispersion > "
CTR = "Statistics > Measures of Central Tendency > "

Q(111, r"""A box contains 2 white balls, 3 black balls and 4 red balls. What is the number of ways of drawing 3 balls from the box with at least one black ball?""",
  ["84", "72", "64", "48"], "C", "Algebra > Permutations and Combinations > Combinations", 35,
  r"""Step 1: Total ways to draw 3 balls from 9 is $C(9,3)=84$.
Step 2: Ways with no black ball (from the other 6) is $C(6,3)=20$, so at least one black ball: $84-20=64$.
Answer: (c)""", theme="Selections with at least one black ball")
Q(112, r"""During war one ship out of 5 was sunk on an average in making a certain voyage. What is the probability that exactly 3 out of 5 ships would arrive safely?""",
  [r"$\dfrac{16}{625}$", r"$\dfrac{32}{625}$", r"$\dfrac{64}{625}$", r"$\dfrac{128}{625}$"], "D",
  "Probability > Probability Distributions > Binomial Distribution", 40,
  r"""Step 1: Each ship is sunk with probability $\frac15$ and arrives safely with probability $\frac45$.
Step 2: $P=C(5,3)\left(\frac45\right)^3\left(\frac15\right)^2=10\cdot\dfrac{64}{3125}=\dfrac{128}{625}$.
Answer: (d)""", theme="Exactly three of five ships arrive safely")
Q(113, r"""A card is drawn from a pack of 52 cards. A gambler bets that it is either a spade or an ace. The odds against his winning are""",
  ["9 : 4", "35 : 17", "17 : 35", "4 : 9"], "A",
  "Probability > Classical Probability > Addition and Multiplication Rules", 35,
  r"""Step 1: Spades (13) or aces (4) with the ace of spades counted once: $13+4-1=16$ favourable cards.
Step 2: Favourable : unfavourable $=16:36=4:9$, so the odds against winning are $36:16=9:4$.
Answer: (a)""", theme="Odds against drawing a spade or an ace")
Q(114, r"""The coefficient of correlation between ages of husband and wife at the time of marriage for a given set of 100 couples was noted to be 0.7. Assume that all these couples survive to celebrate the silver jubilee of their marriage. The coefficient of correlation at that point of time will be""",
  ["1", "0.9", "0.7", "0.3"], "C", "Statistics > Correlation > Correlation Coefficient", 35,
  r"""Step 1: After 25 years both ages increase by the same constant, i.e. a change of origin.
Step 2: The correlation coefficient does not change with a change of origin, so it stays 0.7.
Answer: (c)""", theme="Correlation is unchanged by a shift of origin")
Q(115, r"""The completion of a construction job may be delayed due to strike. The probability of strike is 0.6. The probability that the construction job gets completed on time if there is no strike is 0.85 and the probability that the construction job gets completed on time if there is a strike is 0.35. What is the probability that the construction job will not be completed on time?""",
  ["0.35", "0.45", "0.55", "0.65"], "B",
  "Probability > Conditional Probability > Conditional Probability and Independence", 45,
  r"""Step 1: $P(\text{not on time})=P(\text{strike})\cdot P(\text{late}\mid\text{strike})+P(\text{no strike})\cdot P(\text{late}\mid\text{no strike})$.
Step 2: $=0.6\times0.65+0.4\times0.15=0.39+0.06=0.45$.
Answer: (b)""", theme="Total probability with and without a strike")

P("ii22_mk", "Marks of 50 students in four subjects", r"""The mean and standard deviation (SD) of marks obtained by 50 students of a class in 4 subjects are given below:

| Subject | Mathematics | Physics | Chemistry | Biology |
|---|---|---|---|---|
| Mean Marks | 40 | 28 | 38 | 36 |
| SD | 15 | 12 | 14 | 16 |""")
Q(116, r"""Which one of the following subjects shows highest variability of marks?""", ["Mathematics", "Physics", "Chemistry", "Biology"], "D", DSP + "Variance and Standard Deviation", 30,
  r"""Step 1: Compare the coefficients of variation $\frac{SD}{\text{mean}}\times100$: Mathematics 37.5%, Physics 42.9%, Chemistry 36.8%, Biology 44.4%.
Step 2: Biology has the highest value, and it also has the largest SD (16), so it shows the highest variability.
Answer: (d)""", passage="ii22_mk", pattern=LS, theme="Compare variability across subjects")
Q(117, r"""What is the coefficient of variation of marks in Mathematics?""", ["37.5%", "38.0%", "38.5%", "39.0%"], "A", DSP + "Variance and Standard Deviation", 25,
  r"""Step 1: Coefficient of variation $=\dfrac{SD}{\text{mean}}\times100$.
Step 2: $=\dfrac{15}{40}\times100=37.5\%$.
Answer: (a)""", passage="ii22_mk", pattern=LS, theme="Coefficient of variation")

P("ii22_gf", "Grouped frequency distribution", r"""Consider the following grouped frequency distribution:

| Class | 0-10 | 10-20 | 20-30 | 30-40 | 40-50 | 50-60 |
|---|---|---|---|---|---|---|
| Frequency | 1 | 2 | 4 | 6 | 4 | 3 |""")
Q(118, r"""What is the median of the distribution?""", ["34", "34.5", "35", "35.5"], "C", CTR + "Median", 35,
  r"""Step 1: $N=20$, so $\frac N2=10$. Cumulative frequencies are 1, 3, 7, 13, 17, 20, so the median class is 30-40.
Step 2: Median $=30+\dfrac{10-7}{6}\times10=35$.
Answer: (c)""", passage="ii22_gf", pattern=LS, theme="Median of a grouped distribution")
Q(119, r"""What is mean deviation about the median?""", ["11.4", "11.1", "10.8", "10.5"], "D", DSP + "Range and Mean Deviation", 45,
  r"""Step 1: Class marks 5, 15, 25, 35, 45, 55 differ from the median 35 by 30, 20, 10, 0, 10, 20.
Step 2: $\sum f|d|=30+40+40+0+40+60=210$, so the mean deviation is $\dfrac{210}{20}=10.5$.
Answer: (d)""", passage="ii22_gf", pattern=LS, theme="Mean deviation about the median")
Q(120, r"""What is the mean deviation about the mean?""", ["10.15", "10.65", "11.15", "11.65"], "B", DSP + "Range and Mean Deviation", 50,
  r"""Step 1: Mean $=\dfrac{5+30+100+210+180+165}{20}=\dfrac{690}{20}=34.5$.
Step 2: $\sum f|x-34.5|=29.5+39+38+3+42+61.5=213$, so the mean deviation is $\dfrac{213}{20}=10.65$.
Answer: (b)""", passage="ii22_gf", pattern=LS, theme="Mean deviation about the mean")
