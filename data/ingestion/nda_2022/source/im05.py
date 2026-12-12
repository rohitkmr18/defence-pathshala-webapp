from qfmt import Q, P, F, W

# NDA I 2022 Mathematics (publisher solved-paper reprint, English), Q101-120
LS = "Linked Item Set"
MEAN = "Statistics > Measures of Central Tendency > Mean"
MED = "Statistics > Measures of Central Tendency > Median"
CP = "Probability > Conditional Probability > Conditional Probability and Independence"
BIN = "Probability > Probability Distributions > Binomial Distribution"

Q(101, r"""Two digits out of 1, 2, 3, 4, 5 are chosen at random and multiplied together. What is the probability that the last digit in the product appears as 0?""",
  [r"$\dfrac1{10}$", r"$\dfrac15$", r"$\dfrac25$", r"$\dfrac45$"], "B", "Probability > Classical Probability > Events and Sample Space", 40,
  r"""Step 1: The product ends in 0 only if one digit is 5 and the other is even.
Step 2: Favourable pairs are $\{2,5\}$ and $\{4,5\}$, out of $C(5,2)=10$ pairs.
Step 3: Probability $=\tfrac2{10}=\tfrac15$.
Answer: (b)""", theme="Last digit of a product of two chosen digits")

Q(102, r"""The frequency curve (assuming unimodal) corresponding to the data obtained in an experiment is skewed to the left. What conclusion can be drawn from the curve?""",
  ["Mean > Median > Mode", "Mean > Mode > Median", "Median > Mean > Mode", "Mode > Median > Mean"], "D", MEAN, 30,
  r"""Step 1: In a left-skewed (negatively skewed) distribution the long tail is on the left and pulls the mean down the most.
Step 2: The order is Mean < Median < Mode, i.e. Mode > Median > Mean.
Answer: (d)""", theme="Order of mean, median and mode under negative skew")

Q(103, r"""The variance of five positive observations is 3.6. If four of the observations are 2, 2, 4, 5 then what is the remaining observation?""",
  ["4", "5", "7", "9"], "C", "Statistics > Measures of Dispersion > Variance and Standard Deviation", 55,
  r"""Step 1: Let the fifth value be $x$. Then $\bar x=\dfrac{13+x}5$ and $\sum x_i^2=49+x^2$.
Step 2: $\dfrac{49+x^2}5-\left(\dfrac{13+x}5\right)^2=3.6$ gives $4x^2-26x-14=0$, i.e. $2x^2-13x-7=0$.
Step 3: $x=7$ or $-\tfrac12$; the observations are positive, so $x=7$.
Answer: (c)""", theme="Missing observation from a given variance")

Q(104, r"""What is the arithmetic mean of 50 terms of an AP with first term 4 and common difference 4?""",
  ["50", "51", "100", "102"], "D", MEAN, 25,
  r"""Step 1: The 50th term is $4+49\cdot4=200$.
Step 2: The mean of an AP is the average of the first and last terms: $\dfrac{4+200}2=102$.
Answer: (d)""", theme="Mean of an arithmetic progression")

Q(105, r"""What is the coefficient of mean deviation of 21, 34, 23, 39, 26, 37, 40, 20, 33, 27 (taken from mean)?""",
  ["0.11", "0.22", "0.33", "0.44"], "B", "Statistics > Measures of Dispersion > Range and Mean Deviation", 45,
  r"""Step 1: The sum is 300, so the mean is 30.
Step 2: The absolute deviations are 9, 4, 7, 9, 4, 7, 10, 10, 3, 3, adding to 66, so the mean deviation is 6.6.
Step 3: Coefficient $=\dfrac{6.6}{30}=0.22$.
Answer: (b)""", theme="Coefficient of mean deviation about the mean")

P("i22_dev", "Deviations of a set of values from different points",
  r"""The algebraic sum of the deviations of a set of values $x_1,x_2,x_3,\dots,x_n$ measured from 100 is $-20$ and the algebraic sum of the deviations of the same set of values measured from 92 is 140.""")
Q(106, r"""What is the mean of the values?""", ["91", "96", "98", "99"], "D", MEAN, 45,
  r"""Step 1: $\sum x_i-100n=-20$ and $\sum x_i-92n=140$. Subtracting, $8n=160$, so $n=20$.
Step 2: $\sum x_i=2000-20=1980$, so the mean is $\dfrac{1980}{20}=99$.
Answer: (d)""", passage="i22_dev", pattern=LS, theme="Mean from sums of deviations")
Q(107, r"""What is the algebraic sum of the deviations of the same set of values measured from 99?""", ["0", "10", "20", "40"], "A", MEAN, 20,
  r"""Step 1: 99 is the mean of the values.
Step 2: The algebraic sum of deviations from the mean is always 0.
Answer: (a)""", passage="i22_dev", pattern=LS, theme="Deviations from the mean sum to zero")
Q(108, r"""If the algebraic sum of the deviations of the same set of values measured from $y$ is 180, then what is the value of $y$?""", ["80", "85", "90", "95"], "C", MEAN, 40,
  r"""Step 1: $\sum(x_i-y)=1980-20y=180$.
Step 2: $20y=1800$, so $y=90$.
Answer: (c)""", passage="i22_dev", pattern=LS, theme="Origin giving a stated sum of deviations")

P("i22_ap51", "Marks of 51 students in AP", r"""The marks obtained by 51 students in a class are in AP with its first term 4 and common difference 3.""")
Q(109, r"""What is the mean of the marks?""", ["67", "71", "75", "79"], "D", MEAN, 35,
  r"""Step 1: For an AP with an odd number of terms the mean equals the middle term, the 26th.
Step 2: $a_{26}=4+25\cdot3=79$.
Answer: (d)""", passage="i22_ap51", pattern=LS, theme="Mean of an AP of marks")
Q(110, r"""What is the median of the marks?""", ["79.5", "79", "78.5", "77"], "B", MED, 30,
  r"""Step 1: With 51 values in order, the median is the 26th value.
Step 2: It is $4+25\cdot3=79$.
Answer: (b)""", passage="i22_ap51", pattern=LS, theme="Median of an AP of marks")
Q(111, r"""What is the sum of the deviations measured from the median?""", ["-1", "0", "1", "2"], "B", MED, 30,
  r"""Step 1: The median 79 equals the mean here.
Step 2: Deviations from the mean sum to zero.
Answer: (b)""", passage="i22_ap51", pattern=LS, theme="Sum of deviations from a median equal to the mean")

P("i22_job", "Applicants by qualification and experience",
  r"""There are 90 applicants for a job. Some of them are graduates. Some of them have less than three years experience.

| | Number of graduates | Number of non-graduates |
|---|---|---|
| At least 3 years experience | 18 | 9 |
| Less than 3 years experience | 36 | 27 |

Let $G$ be the event that the first applicant interviewed is a graduate and $T$ be the event that the first applicant interviewed has at least 3 year experience.""")
Q(112, r"""What is $P(G\cap\overline T)$ equal to?""", [r"$\dfrac15$", r"$\dfrac25$", r"$\dfrac35$", r"$\dfrac45$"], "B", "Probability > Classical Probability > Events and Sample Space", 30,
  r"""Step 1: $G\cap\overline T$ is graduates with less than 3 years experience: 36 applicants.
Step 2: Probability $=\tfrac{36}{90}=\tfrac25$.
Answer: (b)""", passage="i22_job", pattern=LS, theme="Joint probability from a two-way table")
Q(113, r"""What is $P(G\,|\,\overline T)$?""", [r"$\dfrac27$", r"$\dfrac37$", r"$\dfrac47$", r"$\dfrac57$"], "C", CP, 35,
  r"""Step 1: Applicants with less than 3 years experience: $36+27=63$.
Step 2: Among them 36 are graduates, so $P=\tfrac{36}{63}=\tfrac47$.
Answer: (c)""", passage="i22_job", pattern=LS, theme="Conditional probability from a two-way table")
Q(114, r"""What is $P(\overline T\,|\,\overline G)$ equal to?""", [r"$\dfrac14$", r"$\dfrac13$", r"$\dfrac35$", r"$\dfrac34$"], "D", CP, 35,
  r"""Step 1: Non-graduates number $9+27=36$.
Step 2: Of these 27 have less than 3 years experience, so $P=\tfrac{27}{36}=\tfrac34$.
Answer: (d)""", passage="i22_job", pattern=LS, theme="Conditional probability on non-graduates")

P("i22_dis", "Incidence of a disease among workers",
  r"""The incidence of suffering from a diseases among workers in an industry has a chance of $33\tfrac13\%$.""")
Q(115, r"""What is the probability that exactly 3 out of 6 workers suffer from a disease?""", [r"$\dfrac{80}{729}$", r"$\dfrac{10}{81}$", r"$\dfrac{10}{243}$", r"$\dfrac{160}{729}$"], "D", BIN, 40,
  r"""Step 1: Each worker suffers with probability $p=\tfrac13$.
Step 2: $P(X=3)=C(6,3)\left(\tfrac13\right)^3\left(\tfrac23\right)^3=20\cdot\tfrac8{729}=\tfrac{160}{729}$.
Answer: (d)""", passage="i22_dis", pattern=LS, theme="Binomial probability of exactly three")
Q(116, r"""What is the probability that no one out of 6 workers suffers from a disease?""", [r"$\dfrac{665}{729}$", r"$\dfrac{64}{729}$", r"$\dfrac4{243}$", r"$\dfrac1{729}$"], "B", BIN, 30,
  r"""Step 1: Each worker is free of the disease with probability $\tfrac23$.
Step 2: $P(X=0)=\left(\tfrac23\right)^6=\tfrac{64}{729}$.
Answer: (b)""", passage="i22_dis", pattern=LS, theme="Binomial probability of none")
Q(117, r"""What is the probability that at least one out of 6 workers suffer from a disease?""", [r"$\dfrac{728}{729}$", r"$\dfrac{665}{729}$", r"$\dfrac{653}{729}$", r"$\dfrac{596}{729}$"], "B", BIN, 30,
  r"""Step 1: $P(X\ge1)=1-P(X=0)$.
Step 2: $=1-\tfrac{64}{729}=\tfrac{665}{729}$.
Answer: (b)""", passage="i22_dis", pattern=LS, theme="Binomial probability of at least one")

P("i22_freq", "A frequency distribution with unknown frequencies",
  r"""Consider the following frequency distribution.

| Class | 0-20 | 20-40 | 40-60 | 60-80 | 80-100 |
|---|---|---|---|---|---|
| Frequency | 17 | $p+q$ | 32 | $p-3q$ | 19 |

The total frequency is 120. The mean is 50.""")
Q(118, r"""What is the value of $p$?""", ["25", "26", "27", "28"], "C", MEAN, 55,
  r"""Step 1: The total is $68+2p-2q=120$, so $p-q=26$.
Step 2: With class marks 10, 30, 50, 70, 90, $\sum fx=3480+100p-180q=6000$, so $5p-9q=126$.
Step 3: Substituting $p=q+26$: $-4q+130=126$, so $q=1$ and $p=27$.
Answer: (c)""", passage="i22_freq", pattern=LS, theme="Unknown frequencies from total and mean")
Q(119, r"""What is the value of $q$?""", ["1", "2", "3", "4"], "A", MEAN, 30,
  r"""Step 1: From the earlier solution $p-q=26$ and $5p-9q=126$.
Step 2: Solving, $q=1$.
Answer: (a)""", passage="i22_freq", pattern=LS, theme="Second unknown frequency")
Q(120, r"""If the frequency of each class is doubled, then what would be the mean?""", ["25", "50", "75", "100"], "B", MEAN, 25,
  r"""Step 1: Doubling every frequency doubles both $\sum fx$ and $\sum f$.
Step 2: Their ratio, the mean, stays 50.
Answer: (b)""", passage="i22_freq", pattern=LS, theme="Mean unchanged by scaling all frequencies")
