from qfmt import Q, P, F, W

# NDA II 2022 Mathematics, Set A (DFRG-S-MTH), English pages, Q93-110
S2 = "2-Statement Combination"
STD4 = ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]
WHICH = "\n\nWhich of the statements given above is/are correct?"
DEF = "Integral Calculus and Differential Equations > Definite Integrals > Properties of Definite Integrals"
DEQ = "Integral Calculus and Differential Equations > Differential Equations > "
PRB = "Probability > Classical Probability > Events and Sample Space"

Q(93, r"""Consider the following statements in respect of the function $f(x)=\begin{cases}|x|+1,&0<|x|\le3\\1,&x=0\end{cases}$

1. The function attains maximum value only at $x=3$

2. The function attains local minimum only at $x=0$""" + WHICH, STD4, "B",
  "Differential Calculus > Applications of Derivatives > Maxima and Minima", 45,
  r"""Step 1: The domain is $[-3,3]$ and $f(\pm3)=4$ is the maximum, so it is attained at $x=3$ and also at $x=-3$; statement 1 is false.
Step 2: $f(x)\ge1$ with $f(0)=1$, and elsewhere $f=|x|+1$ has no turning point, so the only local minimum is at $x=0$; statement 2 is true.
Answer: (b)""", pattern=S2, theme="Extrema of a piecewise modulus function")
Q(94, r"""What is $\displaystyle\int_0^1\ln\left(\dfrac1x-1\right)dx$ equal to?""", ["-1", "0", "1", r"$\ln2$"], "B", DEF, 40,
  r"""Step 1: $\ln\left(\frac1x-1\right)=\ln(1-x)-\ln x$.
Step 2: $\int_0^1\ln(1-x)dx=\int_0^1\ln x\,dx=-1$ by the property $\int_0^af(x)dx=\int_0^af(a-x)dx$, so the difference is 0.
Answer: (b)""", theme="Definite integral using the reflection property")
Q(95, r"""If $\displaystyle\int_0^{\pi/2}(\sin^4x+\cos^4x)dx=k$, then what is the value of $\displaystyle\int_0^{20\pi}(\sin^4x+\cos^4x)dx$?""", [r"$k$", r"$10k$", r"$20k$", r"$40k$"], "D", DEF, 40,
  r"""Step 1: $\sin^4x+\cos^4x=1-\tfrac12\sin^22x$ has period $\dfrac\pi2$.
Step 2: $[0,20\pi]$ contains $\dfrac{20\pi}{\pi/2}=40$ periods, so the integral is $40k$.
Answer: (d)""", theme="Integral over many periods")
Q(96, r"""What is $\displaystyle\int_{-\pi/2}^{\pi/2}\left(e^{\cos x}\sin x+e^{\sin x}\cos x\right)dx$ equal to?""", [r"$\dfrac{e^2-1}e$", r"$\dfrac{e^2+1}e$", r"$\dfrac{1-e^2}e$", "0"], "A", DEF, 40,
  r"""Step 1: $e^{\cos x}\sin x$ is odd, so its integral over $[-\frac\pi2,\frac\pi2]$ is 0.
Step 2: $\int e^{\sin x}\cos x\,dx=e^{\sin x}$, giving $e^1-e^{-1}=\dfrac{e^2-1}e$.
Answer: (a)""", theme="Odd-function part plus a direct integral")
Q(97, r"""What is the area of the region enclosed in the first quadrant by $x^2+y^2=\pi^2$, $y=\sin x$ and $x=0$?""", [r"$\dfrac{\pi^3}4-1$", r"$\dfrac{\pi^3}4-2$", r"$\dfrac{\pi^3}2-1$", r"$\dfrac{\pi^2}4-2$"], "B",
  "Integral Calculus and Differential Equations > Area under Curves > Area between Curves", 50,
  r"""Step 1: The quarter circle of radius $\pi$ has area $\dfrac{\pi\cdot\pi^2}4=\dfrac{\pi^3}4$.
Step 2: The region lies above $y=\sin x$ for $0\le x\le\pi$, so subtract $\int_0^\pi\sin x\,dx=2$: area $=\dfrac{\pi^3}4-2$.
Answer: (b)""", theme="Area between a circle and a sine curve")
Q(98, r"""Consider the following statements:

1. The degree of the differential equation $\dfrac{dy}{dx}+\cos\left(\dfrac{dy}{dx}\right)=0$ is 1.

2. The order of the differential equation $\left(\dfrac{d^2y}{dx^2}\right)^3+\cos\left(\dfrac{dy}{dx}\right)=0$ is 2.""" + WHICH, STD4, "B", DEQ + "Order and Degree", 35,
  r"""Step 1: In statement 1 the derivative appears inside $\cos$, so the equation is not a polynomial in $\frac{dy}{dx}$ and its degree is not defined; statement 1 is false.
Step 2: In statement 2 the highest derivative is $\frac{d^2y}{dx^2}$, so the order is 2; statement 2 is true.
Answer: (b)""", pattern=S2, theme="Order and degree of non-polynomial equations")
Q(99, r"""What is the differential equation of the family of parabolas having vertex at origin and axis along positive $y$-axis?""",
  [r"$x\dfrac{dy}{dx}+2y=0$", r"$x\dfrac{dy}{dx}-2y=0$", r"$y\dfrac{dx}{dy}+2x=0$", r"$y\dfrac{dx}{dy}-2x=0$"], "B", DEQ + "Formation", 40,
  r"""Step 1: The family is $x^2=4ay$; differentiating gives $2x=4a\dfrac{dy}{dx}$.
Step 2: Eliminating $a$: $x^2=\dfrac{2x}{y'}\,y$, i.e. $x\dfrac{dy}{dx}-2y=0$.
Answer: (b)""", theme="Differential equation of a family of parabolas")
Q(100, r"""What is the solution of the differential equation $(dy-dx)+\cos x\,(dy+dx)=0$?""",
  [r"$y=\tan\left(\dfrac x2\right)-x+c$", r"$y=\dfrac12\tan\left(\dfrac x2\right)-x+c$", r"$y=2\tan\left(\dfrac x2\right)-x+c$", r"$y=\tan\left(\dfrac x2\right)-2x+c$"], "C", DEQ + "First-order Solutions", 45,
  r"""Step 1: $(1+\cos x)dy=(1-\cos x)dx$, so $\dfrac{dy}{dx}=\dfrac{1-\cos x}{1+\cos x}=\tan^2\dfrac x2=\sec^2\dfrac x2-1$.
Step 2: Integrating, $y=2\tan\dfrac x2-x+c$.
Answer: (c)""", theme="Variable separable equation with half-angle")
Q(101, r"""Let $x$ be the mean of squares of first $n$ natural numbers and $y$ be the square of mean of first $n$ natural numbers. If $\dfrac xy=\dfrac{55}{42}$, then what is the value of $n$?""", ["24", "25", "27", "30"], "C",
  "Algebra > Sequences and Series > Special Series and Means", 45,
  r"""Step 1: $x=\dfrac{(n+1)(2n+1)}6$ and $y=\left(\dfrac{n+1}2\right)^2$, so $\dfrac xy=\dfrac{2(2n+1)}{3(n+1)}$.
Step 2: $\dfrac{2(2n+1)}{3(n+1)}=\dfrac{55}{42}$ gives $84(2n+1)=165(n+1)$, so $3n=81$ and $n=27$.
Answer: (c)""", theme="Ratio of mean of squares to square of mean")

Q(102, r"""What is the probability of getting a composite number in the list of natural numbers from 1 to 50?""", [r"$\dfrac7{10}$", r"$\dfrac{17}{25}$", r"$\dfrac{18}{25}$", r"$\dfrac{33}{50}$"], "B", PRB, 30,
  r"""Step 1: There are 15 primes up to 50, and 1 is neither prime nor composite, so there are $50-15-1=34$ composite numbers.
Step 2: Probability $=\dfrac{34}{50}=\dfrac{17}{25}$.
Answer: (b)""", theme="Probability of a composite number")
Q(103, r"""If $n>7$, then what is the probability that $C(n,7)$ is a multiple of 7?""", ["0", r"$\dfrac17$", r"$\dfrac12$", "1"], "B", PRB, 60,
  r"""Step 1: By Lucas' theorem $C(n,7)\equiv\left\lfloor\dfrac n7\right\rfloor\pmod7$, so $C(n,7)$ is a multiple of 7 exactly when $\lfloor n/7\rfloor$ is a multiple of 7.
Step 2: This happens for one in every seven values of $n$ (for example $n=49$ to $55$), so the probability is $\dfrac17$.
Answer: (b)""", theme="Divisibility of C(n,7) by 7")
F(103, "No sample space is stated for n. Keyed as the natural density of n with C(n,7) divisible by 7, which is 1/7 by Lucas' theorem; 0, 1/2 and 1 are all wrong.")
Q(104, r"""Two numbers $x$ and $y$ are chosen at random from a set of first 10 natural numbers. What is the probability that $(x+y)$ is divisible by 4?""", [r"$\dfrac15$", r"$\dfrac29$", r"$\dfrac8{45}$", r"$\dfrac7{45}$"], "B", PRB, 50,
  r"""Step 1: Choosing two different numbers gives $C(10,2)=45$ pairs. By remainder mod 4 the numbers are: 0: $\{4,8\}$, 1: $\{1,5,9\}$, 2: $\{2,6,10\}$, 3: $\{3,7\}$.
Step 2: Pairs with sum divisible by 4: $(0,0)=1$, $(2,2)=3$, $(1,3)=6$, total 10, so the probability is $\dfrac{10}{45}=\dfrac29$.
Answer: (b)""", theme="Pair sums divisible by 4")
F(104, "Read as two distinct numbers chosen without replacement. With replacement the probability is 1/4, which is not among the options.")
Q(105, r"""A number $x$ is chosen at random from first $n$ natural numbers. What is the probability that the number chosen satisfies $x+\dfrac1x>2$?""", [r"$\dfrac1n$", r"$\dfrac1{2n}$", r"$\dfrac{n-1}n$", "1"], "C", PRB, 35,
  r"""Step 1: For positive $x$, $x+\dfrac1x\ge2$ with equality only at $x=1$, so the inequality holds for $x=2,3,\dots,n$.
Step 2: That is $n-1$ favourable numbers, so the probability is $\dfrac{n-1}n$.
Answer: (c)""", theme="Probability using the AM-GM inequality")
Q(106, r"""Three fair dice are tossed once. What is the probability that they show different numbers that are in $AP$?""", [r"$\dfrac1{12}$", r"$\dfrac1{18}$", r"$\dfrac1{36}$", r"$\dfrac1{72}$"], "B", PRB, 50,
  r"""Step 1: The AP triples from $1$ to $6$ are the 4 with difference 1 and the 2 with difference 2, i.e. 6 sets; each can show in the thrown order as an increasing or a decreasing AP, giving $6\times2=12$ favourable outcomes.
Step 2: Probability $=\dfrac{12}{216}=\dfrac1{18}$.
Answer: (b)""", theme="Dice showing distinct numbers in AP")
F(106, "Read as the three numbers being in AP in the order shown. Counting only increasing APs would give 1/36 (option c) and any order would give 1/6.")
Q(107, r"""If $P(A)=0.5$, $P(B)=0.7$ and $P(A\cap B)=0.3$, then what is the value of $P(A'\cap B')+P(A'\cap B)+P(A\cap B')$?""", ["0.6", "0.7", "0.8", "0.9"], "B",
  "Probability > Classical Probability > Addition and Multiplication Rules", 30,
  r"""Step 1: The three events together make up everything except $A\cap B$.
Step 2: Their total probability is $1-P(A\cap B)=1-0.3=0.7$.
Answer: (b)""", theme="Probability of all regions except the intersection")
Q(108, r"""Five coins are tossed once. What is the probability of getting at most four tails?""", [r"$\dfrac{31}{32}$", r"$\dfrac{15}{16}$", r"$\dfrac{29}{32}$", r"$\dfrac78$"], "A",
  "Probability > Probability Distributions > Binomial Distribution", 25,
  r"""Step 1: The only outcome excluded is five tails, with probability $\left(\frac12\right)^5=\frac1{32}$.
Step 2: $P(\text{at most four tails})=1-\dfrac1{32}=\dfrac{31}{32}$.
Answer: (a)""", theme="At most four tails in five tosses")
Q(109, r"""Three fair dice are thrown. What is the probability of getting a total greater than or equal to 15?""", [r"$\dfrac{19}{216}$", r"$\dfrac1{12}$", r"$\dfrac{17}{216}$", r"$\dfrac5{54}$"], "D", PRB, 45,
  r"""Step 1: The number of ways to get totals 15, 16, 17, 18 with three dice are 10, 6, 3, 1, which is 20 outcomes.
Step 2: Probability $=\dfrac{20}{216}=\dfrac5{54}$.
Answer: (d)""", theme="Total of three dice at least 15")
Q(110, r"""The probability that a person hits a target is 0.5. What is the probability of at least one hit in 4 shots?""", [r"$\dfrac18$", r"$\dfrac1{16}$", r"$\dfrac{15}{16}$", r"$\dfrac78$"], "C",
  "Probability > Probability Distributions > Binomial Distribution", 25,
  r"""Step 1: The probability of no hit in 4 shots is $(0.5)^4=\dfrac1{16}$.
Step 2: At least one hit has probability $1-\dfrac1{16}=\dfrac{15}{16}$.
Answer: (c)""", theme="At least one hit in repeated shots")
