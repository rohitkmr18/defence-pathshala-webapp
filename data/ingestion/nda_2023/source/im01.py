from qfmt import Q, P, F, W

# NDA I 2023 Mathematics, Set A (A-ASGT-B-GNL), English pages, Q1-60
S2 = "2-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"

Q(1, r"""If $\omega$ is a non-real cube root of 1, then what is the value of $\left|\dfrac{1-\omega}{\omega+\omega^2}\right|$?""",
  [r"$\sqrt3$", r"$\sqrt2$", "1", r"$\dfrac4{\sqrt3}$"], "A", "Algebra > Complex Numbers > Cube Roots of Unity", 20,
  r"""Step 1: $\omega+\omega^2=-1$, so the denominator has modulus 1.
Step 2: $|1-\omega|=\sqrt{(1+\tfrac12)^2+\tfrac34}=\sqrt3$.
Answer: (a)""", theme="Modulus involving cube roots of unity")

Q(2, r"""What is the number of 6-digit numbers that can be formed only by using 0, 1, 2, 3, 4 and 5 (each once); and divisible by 6?""",
  ["96", "120", "192", "312"], "D", "Algebra > Permutations and Combinations > Permutations", 40,
  r"""Step 1: The digit sum is 15, so every arrangement is divisible by 3; only evenness is needed.
Step 2: Last digit 0: $5!=120$. Last digit 2 or 4: $5!-4!=96$ each, giving 192.
Step 3: $120+192=312$.
Answer: (d)""", theme="Divisibility by 6 with a zero digit")

Q(3, r"""What is the binary number equivalent to decimal number 1011?""",
  ["1011", "111011", "11111001", "111110011"], "D", "Algebra > Number Systems > Binary and Decimal Systems", 25,
  r"""Step 1: $1011=512+256+128+64+32+16+2+1$, which is $1111110011_2$ (ten digits).
Step 2: No option equals this; option (d) as printed has only nine digits ($111110011_2=499$). Option (d) is the closest.
Answer: (d) (closest)""", theme="Decimal to binary conversion")
W(3, "Decimal 1011 = 1111110011 in binary (10 digits); option (d) as printed is 111110011 (9 digits, = 499), so no option is correct.")

Q(4, r"""Let $A$ be a matrix of order $3\times3$. If $|A|=4$ and $|2\,\mathrm{adj}(3A)|=2^{\alpha}3^{\beta}$, then what is the value of $(\alpha+\beta)$?""",
  ["12", "13", "17", "24"], "B", "Matrices and Determinants > Matrices > Adjoint and Inverse", 40,
  r"""Step 1: $|3A|=27\cdot4=108$ and $|\mathrm{adj}(3A)|=108^2$.
Step 2: $|2\,\mathrm{adj}(3A)|=2^3\cdot108^2=2^3\cdot(2^2 3^3)^2=2^7\,3^6$.
Step 3: $\alpha+\beta=13$.
Answer: (b)""", theme="Determinant of a scaled adjoint")

Q(5, r"""If $\alpha$ and $\beta$ are the distinct roots of equation $x^2-x+1=0$, then what is the value of $\left|\dfrac{\alpha^{100}+\beta^{100}}{\alpha^{100}-\beta^{100}}\right|$?""",
  [r"$\sqrt3$", r"$\sqrt2$", "1", r"$\dfrac1{\sqrt3}$"], "D", "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 55,
  r"""Step 1: $\alpha,\beta=e^{\pm i\pi/3}$, so $\alpha^{100}=e^{100i\pi/3}=-e^{i\pi/3}$ and $\beta^{100}=-e^{-i\pi/3}$.
Step 2: Sum $=-2\cos\frac\pi3=-1$; difference $=-2i\sin\frac\pi3=-i\sqrt3$.
Step 3: The modulus of the ratio is $\dfrac1{\sqrt3}$.
Answer: (d)""", theme="High power of a root of x^2 - x + 1")

Q(6, r"""Let $A$ and $B$ be symmetric matrices of same order, then which one of the following is correct regarding $(AB-BA)$?

1. Its diagonal entries are equal but nonzero

2. The sum of its non-diagonal entries is zero

Select the correct answer using the code given below:""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", "Matrices and Determinants > Matrices > Transpose, Symmetric and Skew-symmetric", 40,
  r"""Step 1: $(AB-BA)^T=BA-AB=-(AB-BA)$, so it is skew-symmetric.
Step 2: Diagonal entries are all zero, so statement 1 is false. Non-diagonal entries pair as $a_{ij}=-a_{ji}$, so their sum is zero and statement 2 is true.
Answer: (b)""", pattern=S2, theme="Commutator of symmetric matrices")

Q(7, r"""Consider the following statements in respect of square matrices $A$, $B$, $C$ each of same order $n$:

1. $AB=AC\Rightarrow B=C$ if $A$ is non-singular

2. If $BX=CX$ for every column matrix $X$ having $n$ rows then $B=C$

Which of the statements given above is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", "Matrices and Determinants > Matrices > Types and Operations", 30,
  r"""Step 1: If $A$ is non-singular, pre-multiplying $AB=AC$ by $A^{-1}$ gives $B=C$.
Step 2: Taking $X$ as each standard column in turn shows every column of $B$ equals that of $C$, so $B=C$.
Answer: (c)""", pattern=S2, theme="Cancellation laws for matrices")

Q(8, r"""The system of linear equations $x+2y+z=4$, $2x+4y+2z=8$ and $3x+6y+3z=10$ has""",
  ["a unique solution", "infinite many solutions", "no solution", "exactly three solutions"], "C", "Matrices and Determinants > Determinants > Linear Systems and Consistency", 25,
  r"""Step 1: The first two equations are the same plane, $x+2y+z=4$.
Step 2: The third gives $x+2y+z=\tfrac{10}3\ne4$, which contradicts it.
Answer: (c)""", theme="Inconsistent parallel planes")

Q(9, r"""Let $AX=B$ be a system of 3 linear equations with 3-unknowns. Let $X_1$ and $X_2$ be its two distinct solutions. If the combination $aX_1+bX_2$ is a solution of $AX=B$; where $a,b$ are real numbers, then which one of the following is correct?""",
  [r"$a=b$", r"$a+b=1$", r"$a+b=0$", r"$a-b=1$"], "B", "Matrices and Determinants > Determinants > Linear Systems and Consistency", 40,
  r"""Step 1: $A(aX_1+bX_2)=aB+bB=(a+b)B$.
Step 2: This must equal $B$, so $a+b=1$.
Answer: (b)""", theme="Combination of two solutions")

Q(10, r"""What is the sum of the roots of the equation $\begin{vmatrix}0&x-a&x-b\\0&0&x-c\\x+b&x+c&1\end{vmatrix}=0$?""",
  [r"$a+b+c$", r"$a-b+c$", r"$a+b-c$", r"$a-b-c$"], "B", "Matrices and Determinants > Determinants > Evaluation and Properties", 40,
  r"""Step 1: Expanding along the first column gives $(x+b)\,(x-a)(x-c)=0$.
Step 2: The roots are $-b,\ a,\ c$, whose sum is $a-b+c$.
Answer: (b)""", theme="Roots from a determinant equation")

Q(11, r"""If $2-i\sqrt3$ where $i=\sqrt{-1}$ is a root of the equation $x^2+ax+b=0$, then what is the value of $(a+b)$?""",
  ["-11", "-3", "0", "3"], "D", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 25,
  r"""Step 1: The other root is the conjugate $2+i\sqrt3$ (real coefficients).
Step 2: Sum $=4=-a$ so $a=-4$; product $=7=b$.
Step 3: $a+b=3$.
Answer: (d)""", theme="Complex conjugate root")

Q(12, r"""If $z=\dfrac{1+i\sqrt3}{1-i\sqrt3}$ where $i=\sqrt{-1}$, then what is the argument of $z$?""",
  [r"$\dfrac\pi3$", r"$\dfrac{2\pi}3$", r"$\dfrac{4\pi}3$", r"$\dfrac{5\pi}6$"], "B", "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 25,
  r"""Step 1: $1+i\sqrt3=2e^{i\pi/3}$ and $1-i\sqrt3=2e^{-i\pi/3}$.
Step 2: $z=e^{2i\pi/3}$, so $\arg z=\dfrac{2\pi}3$.
Answer: (b)""", theme="Argument of a quotient")

Q(13, r"""If $a,b,c$ are in AP, then what is $\begin{vmatrix}x+1&x+2&x+3\\x+2&x+3&x+4\\x+a&x+b&x+3\end{vmatrix}$ equal to?""",
  ["-1", "0", "1", "2"], "B", "Matrices and Determinants > Determinants > Evaluation and Properties", 35,
  r"""Step 1: With the third row $(x+a,\ x+b,\ x+c)$, the three rows lie in the span of $(1,1,1)$ and $(1,2,3)$ because $a,b,c$ are in AP.
Step 2: Hence the determinant is 0.
Step 3: As printed (last entry $x+3$) the value is $2b-a-3$, which is not constant.
Answer: (b) (intended)""", theme="Determinant with rows in arithmetic progression")
W(13, "Third row is printed as x+a, x+b, x+3; with that last entry the determinant is 2b-a-3, not a constant in the options. The intended last entry is x+c, which gives 0.")

Q(14, r"""If $\log_x a$, $a^x$ and $\log_b x$ are in GP, then what is $x$ equal to?""",
  [r"$\log_a(\log_b a)$", r"$\log_b(\log_a b)$", r"$\dfrac{\log_a(\log_b a)}2$", r"$\dfrac{\log_b(\log_a b)}2$"], "C", "Algebra > Sequences and Series > Geometric Progression", 55,
  r"""Step 1: $(a^x)^2=\log_x a\cdot\log_b x=\dfrac{\log a}{\log x}\cdot\dfrac{\log x}{\log b}=\log_b a$.
Step 2: $2x\log a=\log(\log_b a)$, so $x=\dfrac{\log_a(\log_b a)}2$.
Answer: (c)""", theme="Logarithms in a GP")

Q(15, r"""If $2^{\frac1c}$, $2^{\frac b{ac}}$, $2^{\frac1a}$ are in GP, then which one of the following is correct?""",
  [r"$a,b,c$ are in AP", r"$a,b,c$ are in GP", r"$a,b,c$ are in HP", r"$ab,bc,ca$ are in AP"], "A", "Algebra > Sequences and Series > Geometric Progression", 40,
  r"""Step 1: The exponents $\dfrac1c,\ \dfrac b{ac},\ \dfrac1a$ must be in AP.
Step 2: $\dfrac{2b}{ac}=\dfrac1c+\dfrac1a=\dfrac{a+c}{ac}$, so $2b=a+c$.
Answer: (a)""", theme="Powers of 2 in a GP")

Q(16, r"""The first and the second terms of an AP are $\dfrac52$ and $\dfrac{23}{12}$ respectively. If $n^{th}$ term is the largest negative term, what is the value of $n$?""",
  ["5", "6", "7", r"$n$ cannot be determined"], "B", "Algebra > Sequences and Series > Arithmetic Progression", 40,
  r"""Step 1: $d=\dfrac{23}{12}-\dfrac{30}{12}=-\dfrac7{12}$, so $a_n=\dfrac52-\dfrac{7(n-1)}{12}$.
Step 2: $a_n<0$ needs $n-1>\dfrac{30}7\approx4.29$, so the first negative term has $n=6$, namely $-\dfrac5{12}$.
Answer: (b)""", theme="First negative term of an AP")

Q(17, r"""For how many integral values of $k$, the equation $x^2-4x+k=0$, where $k$ is an integer has real roots and both of them lie in the interval $(0,5)$?""",
  ["3", "4", "5", "6"], "B", "Algebra > Quadratic Equations and Inequalities > Nature of Roots", 45,
  r"""Step 1: Real roots need $16-4k\ge0$, so $k\le4$.
Step 2: The roots are $2\pm\sqrt{4-k}$; both lie in $(0,5)$ exactly when $k>0$.
Step 3: $k=1,2,3,4$, which is 4 values.
Answer: (b)""", theme="Roots in an interval")

Q(18, r"""In an AP, the first term is $x$ and the sum of the first $n$ terms is zero. What is the sum of next $m$ terms?""",
  [r"$\dfrac{mx(m+n)}{n-1}$", r"$\dfrac{mx(m+n)}{1-n}$", r"$\dfrac{nx(m+n)}{m-1}$", r"$\dfrac{nx(m+n)}{1-m}$"], "B", "Algebra > Sequences and Series > Arithmetic Progression", 55,
  r"""Step 1: $S_n=0$ gives $d=-\dfrac{2x}{n-1}$.
Step 2: The next $m$ terms sum to $S_{m+n}-S_n=S_{m+n}=\dfrac{m+n}2\left[2x-\dfrac{2x(m+n-1)}{n-1}\right]$.
Step 3: This simplifies to $\dfrac{mx(m+n)}{1-n}$.
Answer: (b)""", theme="Sum of the next m terms of an AP")

Q(19, r"""Consider the following statements:

1. $(25)!+1$ is divisible by 26

2. $(6)!+1$ is divisible by 7

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", "Algebra > Number Systems > Divisibility and Remainders", 40,
  r"""Step 1: $25!$ is divisible by 13 and 2, so $25!+1\equiv1\pmod{13}$; statement 1 is false.
Step 2: $6!+1=721=7\times103$; statement 2 is true (Wilson's theorem).
Answer: (b)""", pattern=S2, theme="Factorial plus one")

Q(20, r"""If $z$ is a complex number such that $\dfrac{z-1}{z+1}$ is purely imaginary, then what is $|z|$ equal to?""",
  [r"$\dfrac12$", r"$\dfrac23$", "1", "2"], "C", "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 30,
  r"""Step 1: $\dfrac{z-1}{z+1}=\dfrac{(z-1)(\bar z+1)}{|z+1|^2}$ has real part $\dfrac{|z|^2-1}{|z+1|^2}$.
Step 2: This is 0, so $|z|=1$.
Answer: (c)""", theme="Purely imaginary Mobius quotient")

Q(21, r"""How many real numbers satisfy the equation $|x-4|+|x-7|=15$?""",
  ["Only one", "Only two", "Only three", "Infinitely many"], "B", "Algebra > Quadratic Equations and Inequalities > Inequalities", 35,
  r"""Step 1: For $x<4$: $11-2x=15$ gives $x=-2$.
Step 2: For $x>7$: $2x-11=15$ gives $x=13$. Between 4 and 7 the sum is only 3.
Answer: (b)""", theme="Sum of two absolute values")

Q(22, r"""A mapping $f:A\to B$ defined as $f(x)=\dfrac{2x+3}{3x+5}$, $x\in A$. If $f$ is to be onto, then what are $A$ and $B$ equal to?""",
  [r"$A=R\setminus\{-\tfrac53\}$ and $B=R\setminus\{-\tfrac23\}$", r"$A=R$ and $B=R\setminus\{-\tfrac53\}$", r"$A=R\setminus\{-\tfrac32\}$ and $B=R\setminus\{0\}$", r"$A=R\setminus\{-\tfrac53\}$ and $B=R\setminus\{\tfrac23\}$"], "D",
  "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 40,
  r"""Step 1: The denominator vanishes at $x=-\dfrac53$, so $A=R\setminus\{-\tfrac53\}$.
Step 2: Solving $y=\dfrac{2x+3}{3x+5}$ for $x$ gives $x=\dfrac{3-5y}{3y-2}$, so $y\ne\dfrac23$ and $B=R\setminus\{\tfrac23\}$.
Answer: (d)""", theme="Domain and range of a linear fractional function")

Q(23, r"""$\alpha$ and $\beta$ are distinct real roots of the quadratic equation $x^2+ax+b=0$. Which of the following statements is/are sufficient to find $\alpha$?

1. $\alpha+\beta=0$, $\alpha^2+\beta^2=2$

2. $\alpha\beta^2=-1$, $a=0$

Select the correct answer using the code given below:""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 55,
  r"""Step 1: Statement 1 gives $\beta=-\alpha$ and $\alpha^2=1$, so $\alpha=\pm1$; $\alpha$ is not fixed.
Step 2: Statement 2: $a=0$ gives $\beta=-\alpha$, so $\alpha\beta^2=\alpha^3=-1$ and $\alpha=-1$ uniquely.
Answer: (b)""", pattern=S2, theme="Sufficiency of data on roots")

Q(24, r"""If the sixth term in the binomial expansion of $\left(x^{-\frac83}+x^2\log_{10}x\right)^8$ is 5600, then what is the value of $x$?""",
  ["6", "8", "9", "10"], "D", "Algebra > Binomial Theorem > Expansion and General Term", 55,
  r"""Step 1: $T_6=\binom85\left(x^{-8/3}\right)^3\left(x^2\log_{10}x\right)^5=56\,x^{2}(\log_{10}x)^5$.
Step 2: Setting this to 5600 gives $x^2(\log_{10}x)^5=100$, satisfied by $x=10$.
Answer: (d)""", theme="Specific term of a binomial with a logarithm")

Q(25, r"""How many terms are there in the expansion of $(3x-y)^4(x+3y)^4$?""",
  ["9", "12", "15", "17"], "A", "Algebra > Binomial Theorem > Expansion and General Term", 35,
  r"""Step 1: The product equals $\left[(3x-y)(x+3y)\right]^4=(3x^2+8xy-3y^2)^4$.
Step 2: It is homogeneous of degree 8, so it has terms $x^8,x^7y,\dots,y^8$, which is 9 terms.
Answer: (a)""", theme="Number of terms in a product of binomials")

Q(26, r"""$p$, $q$, $r$ and $s$ are in AP such that $p+s=8$ and $qr=15$. What is the difference between largest and smallest numbers?""",
  ["6", "5", "4", "3"], "A", "Algebra > Sequences and Series > Arithmetic Progression", 35,
  r"""Step 1: $q+r=p+s=8$ and $qr=15$, so $\{q,r\}=\{3,5\}$ and $d=\pm2$.
Step 2: The terms are $1,3,5,7$, so the difference between largest and smallest is 6.
Answer: (a)""", theme="Four terms in AP")

Q(27, r"""Consider the following statements for a fixed natural number $n$:

1. $C(n,r)$ is greatest if $n=2r$

2. $C(n,r)$ is greatest if $n=2r-1$ and $n=2r+1$

Which of the statements given above is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", "Algebra > Permutations and Combinations > Combinations", 40,
  r"""Step 1: For fixed $n$, $C(n,r)$ is largest at $r=\dfrac n2$ when $n$ is even.
Step 2: When $n$ is odd it is largest at $r=\dfrac{n\pm1}2$, i.e. $n=2r\mp1$. Both statements hold.
Answer: (c)""", pattern=S2, theme="Greatest binomial coefficient")

Q(28, r"""$m$ parallel lines cut $n$ parallel lines giving rise to 60 parallelograms. What is the value of $(m+n)$?""",
  ["6", "7", "8", "9"], "D", "Algebra > Permutations and Combinations > Combinations", 40,
  r"""Step 1: The number of parallelograms is $\binom m2\binom n2=60$.
Step 2: $\binom52\binom42=10\times6=60$, so $\{m,n\}=\{5,4\}$ and $m+n=9$.
Answer: (d)""", theme="Parallelograms from two sets of parallel lines")

Q(29, r"""Let $x$ be the number of permutations of the word `PERMUTATIONS' and $y$ be the number of permutations of the word `COMBINATIONS'. Which one of the following is correct?""",
  [r"$x=y$", r"$y=2x$", r"$x=4y$", r"$y=4x$"], "C", "Algebra > Permutations and Combinations > Permutations", 45,
  r"""Step 1: PERMUTATIONS has 12 letters with only T repeated, so $x=\dfrac{12!}{2!}$.
Step 2: COMBINATIONS has 12 letters with O, I, N each repeated twice, so $y=\dfrac{12!}{2!\,2!\,2!}$.
Step 3: $x/y=4$.
Answer: (c)""", theme="Arrangements of letters with repetition")

Q(30, r"""5-digit numbers are formed using the digits 0, 1, 2, 4, 5 without repetition. What is the percentage of numbers which are greater than 50,000?""",
  ["20%", "25%", r"$\dfrac{100}3\%$", r"$\dfrac{110}3\%$"], "B", "Algebra > Permutations and Combinations > Permutations", 40,
  r"""Step 1: Total 5-digit numbers $=4\times4!=96$.
Step 2: Those greater than 50000 start with 5: $4!=24$.
Step 3: $24/96=25\%$.
Answer: (b)""", theme="Percentage of numbers above a threshold")

P("i23_gmam", "GM and AM of sine and cosine", r"""Let $\sin\beta$ be the GM of $\sin\alpha$ and $\cos\alpha$; $\tan\gamma$ be the AM of $\sin\alpha$ and $\cos\alpha$.""")
Q(31, r"""What is $\cos2\beta$ equal to?""",
  [r"$(\cos\alpha-\sin\alpha)^2$", r"$(\cos\alpha+\sin\alpha)^2$", r"$(\cos\alpha-\sin\alpha)^3$", r"$\dfrac{(\cos\alpha-\sin\alpha)^2}2$"], "A", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 35,
  r"""Step 1: $\sin^2\beta=\sin\alpha\cos\alpha$.
Step 2: $\cos2\beta=1-2\sin^2\beta=1-2\sin\alpha\cos\alpha=(\cos\alpha-\sin\alpha)^2$.
Answer: (a)""", passage="i23_gmam", pattern=LS, theme="Double angle from a geometric mean")
Q(32, r"""What is the value of $\sec2\gamma$?""",
  [r"$\dfrac{3-\sin2\alpha}{5+2\sin2\alpha}$", r"$\dfrac{5+\sin2\alpha}{3-\sin2\alpha}$", r"$\dfrac{3-2\sin2\alpha}{4+\sin2\alpha}$", r"$\dfrac{3-\sin2\alpha}{4+3\sin2\alpha}$"], "B", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 45,
  r"""Step 1: $\tan^2\gamma=\dfrac{(\sin\alpha+\cos\alpha)^2}4=\dfrac{1+\sin2\alpha}4$.
Step 2: $\sec2\gamma=\dfrac{1+\tan^2\gamma}{1-\tan^2\gamma}=\dfrac{5+\sin2\alpha}{3-\sin2\alpha}$.
Answer: (b)""", passage="i23_gmam", pattern=LS, theme="sec 2x from tan x")

P("i23_flag", "Flagstaff on a pillar", r"""A flagstaff 20 m long standing on a pillar 10 m high subtends an angle $\tan^{-1}(0.5)$ at a point $P$ on the ground. Let $\theta$ be the angle subtended by the pillar at this point $P$.""")
Q(33, r"""If $x$ is the distance of $P$ from bottom of the pillar, then consider the following statements:

1. $x$ can take two values which are in the ratio $1:3$

2. $x$ can be equal to height of the flagstaff

Which of the statements given above is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", "Trigonometry > Heights and Distances > Angles of Elevation and Depression", 55,
  r"""Step 1: The angle subtended by the flagstaff has $\tan=\dfrac{30/x-10/x}{1+300/x^2}=\dfrac{20x}{x^2+300}=\dfrac12$.
Step 2: $x^2-40x+300=0$ gives $x=10$ or $30$ (ratio 1:3), so statement 1 is true. Neither equals 20, so statement 2 is false.
Answer: (a)""", passage="i23_flag", pattern=LS, theme="Two positions subtending a given angle")
Q(34, r"""What is a possible value of $\tan\theta$?""",
  [r"$\dfrac34$", r"$\dfrac23$", r"$\dfrac13$", r"$\dfrac14$"], "C", "Trigonometry > Heights and Distances > Angles of Elevation and Depression", 40,
  r"""Step 1: $\tan\theta=\dfrac{10}x$ with $x=10$ or $30$.
Step 2: The possible values are 1 and $\dfrac13$.
Answer: (c)""", passage="i23_flag", pattern=LS, theme="Angle subtended by the pillar")

P("i23_tri", "Perimeter versus AM of sines", r"""The perimeter of a triangle $ABC$ is 6 times the AM of sine of angles of the triangle. Further $BC=\sqrt3$ and $CA=1$.""")
Q(35, r"""What is the perimeter of the triangle?""",
  [r"$\sqrt3+1$", r"$\sqrt3+2$", r"$\sqrt3+3$", r"$2\sqrt3+1$"], "C", "Trigonometry > Properties of Triangles > Sine and Cosine Rules", 50,
  r"""Step 1: Perimeter $=2(\sin A+\sin B+\sin C)$ means the circumradius is 1, so $\sin A=\dfrac{\sqrt3}2$ and $\sin B=\dfrac12$.
Step 2: Two triangles fit: $(60^\circ,30^\circ,90^\circ)$ with perimeter $3+\sqrt3$, and $(120^\circ,30^\circ,30^\circ)$ with perimeter $2+\sqrt3$.
Step 3: The intended (right-angled) triangle gives $3+\sqrt3$.
Answer: (c) (intended)""", passage="i23_tri", pattern=LS, theme="Perimeter from circumradius")
W(35, "Both a (60,30,90) triangle and a (120,30,30) triangle satisfy the conditions; perimeters 3+sqrt3 and 2+sqrt3 are both options.")
Q(36, r"""Consider the following statements:

1. $ABC$ is right angled triangle

2. The angles of the triangle are in AP

Which of the statements given above is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 50,
  r"""Step 1: For the intended $(30^\circ,60^\circ,90^\circ)$ triangle, statement 1 holds and 30, 60, 90 are in AP, so statement 2 holds.
Step 2: The other fitting triangle $(120^\circ,30^\circ,30^\circ)$ satisfies neither, so the data do not fix the answer.
Answer: (c) (intended)""", passage="i23_tri", pattern=LS, theme="Type of triangle from circumradius")
W(36, "Depends on the same ambiguous triangle as Q35: the (120,30,30) triangle makes both statements false.")

P("i23_x", "Expression in sin A", r"""Let $x=\dfrac{\sin^2A+\sin A+1}{\sin A}$ where $0<A\le\dfrac\pi2$.""")
Q(37, r"""What is the minimum value of $x$?""", ["1", "2", "3", "4"], "C", "Trigonometry > Trigonometric Ratios and Identities > Identities and Simplification", 35,
  r"""Step 1: $x=\sin A+\dfrac1{\sin A}+1\ge2+1=3$ by AM-GM.
Step 2: Equality needs $\sin A=1$.
Answer: (c)""", passage="i23_x", pattern=LS, theme="Minimum of t + 1/t + 1")
Q(38, r"""At what value of $A$ does $x$ attain the minimum value?""", [r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$", r"$\dfrac\pi2$"], "D", "Trigonometry > Trigonometric Ratios and Identities > Identities and Simplification", 25,
  r"""Step 1: The minimum occurs at $\sin A=1$.
Step 2: In $(0,\tfrac\pi2]$ this is $A=\dfrac\pi2$.
Answer: (d)""", passage="i23_x", pattern=LS, theme="Point of minimum")

P("i23_abc", "Triangle with a given relation among sides", r"""In the triangle $ABC$, $a^2+b^2+c^2=ac+\sqrt3\,bc$.""")
Q(39, r"""What is the nature of the triangle?""", ["Equilateral", "Isosceles", "Right angled triangle", "Scalene but not right angled"], "C", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 50,
  r"""Step 1: Rewrite as $\left(a-\dfrac c2\right)^2+\left(b-\dfrac{\sqrt3c}2\right)^2=0$.
Step 2: So $a=\dfrac c2$ and $b=\dfrac{\sqrt3c}2$, giving $a^2+b^2=c^2$: right angled.
Answer: (c)""", passage="i23_abc", pattern=LS, theme="Completing squares in a side relation")
Q(40, r"""If $c=8$, what is the area of the triangle?""", [r"$4\sqrt3$", r"$6\sqrt3$", r"$8\sqrt3$", r"$12\sqrt3$"], "C", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 35,
  r"""Step 1: $a=4$ and $b=4\sqrt3$.
Step 2: Area $=\dfrac12\cdot4\cdot4\sqrt3=8\sqrt3$.
Answer: (c)""", passage="i23_abc", pattern=LS, theme="Area of the right triangle")

P("i23_fabs", "Sum of three absolute values", r"""Consider the function $f(x)=|x-2|+|3-x|+|4-x|$, where $x\in R$.""")
Q(41, r"""At what value of $x$ does the function attain minimum value?""", ["2", "3", "4", "0"], "B", "Algebra > Quadratic Equations and Inequalities > Inequalities", 30,
  r"""Step 1: A sum of absolute deviations is least at the median of the points 2, 3, 4.
Step 2: The median is 3.
Answer: (b)""", passage="i23_fabs", pattern=LS, theme="Minimum of a sum of absolute values")
Q(42, r"""What is the minimum value of the function?""", ["2", "3", "4", "0"], "A", "Algebra > Quadratic Equations and Inequalities > Inequalities", 25,
  r"""Step 1: $f(3)=1+0+1$.
Step 2: The minimum value is 2.
Answer: (a)""", passage="i23_fabs", pattern=LS, theme="Minimum value of a sum of absolute values")

P("i23_fact", "Sum of factorials", r"""Consider the sum $S=0!+1!+2!+3!+4!+\dots+100!$""")
Q(43, r"""If the sum $S$ is divided by 8, what is the remainder?""", ["0", "1", "2", "Cannot be determined"], "C", "Algebra > Number Systems > Divisibility and Remainders", 40,
  r"""Step 1: $n!$ is divisible by 8 for $n\ge4$.
Step 2: $0!+1!+2!+3!=1+1+2+6=10$, and $10\bmod8=2$.
Answer: (c)""", passage="i23_fact", pattern=LS, theme="Remainder of a factorial sum mod 8")
Q(44, r"""If the sum $S$ is divided by 60, what is the remainder?""", ["1", "3", "17", "34"], "D", "Algebra > Number Systems > Divisibility and Remainders", 40,
  r"""Step 1: $n!$ is divisible by 60 for $n\ge5$.
Step 2: $0!+1!+2!+3!+4!=34$.
Answer: (d)""", passage="i23_fact", pattern=LS, theme="Remainder of a factorial sum mod 60")

P("i23_pqr", "Triangle with its incircle", r"""In a triangle $PQR$, $P$ is the largest angle and $\cos P=\dfrac13$. Further the in-circle of the triangle touches the sides $PQ$, $QR$ and $RP$ at $N$, $L$ and $M$ respectively such that the lengths $PN$, $QL$ and $RM$ are $n$, $n+2$ and $n+4$ respectively where $n$ is an integer.""")
Q(45, r"""What is the value of $n$?""", ["4", "6", "8", "10"], "C", "Trigonometry > Properties of Triangles > Sine and Cosine Rules", 60,
  r"""Step 1: Tangent lengths give $PQ=2n+2$, $PR=2n+4$, $QR=2n+6$.
Step 2: $\cos P=\dfrac{(2n+2)^2+(2n+4)^2-(2n+6)^2}{2(2n+2)(2n+4)}=\dfrac{n-2}{2(n+1)}=\dfrac13$.
Step 3: $3n-6=2n+2$, so $n=8$.
Answer: (c)""", passage="i23_pqr", pattern=LS, theme="Tangent lengths from the incircle")
Q(46, r"""What is the length of the smallest side?""", ["12", "14", "16", "18"], "D", "Trigonometry > Properties of Triangles > Sine and Cosine Rules", 40,
  r"""Step 1: With $n=8$ the sides are $PQ=18$, $PR=20$, $QR=22$.
Step 2: The smallest side is 18.
Answer: (d)""", passage="i23_pqr", pattern=LS, theme="Smallest side of the triangle")

P("i23_sum7", "Sum of six trigonometric ratios", r"""Given that $\sin x+\cos x+\tan x+\cot x+\sec x+\operatorname{cosec}x=7$""")
Q(47, r"""The given equation can be reduced to""", [r"$\sin^22x-44\sin2x+36=0$", r"$\sin^22x+44\sin2x-36=0$", r"$\sin^22x-22\sin2x+18=0$", r"$\sin^22x+22\sin2x-18=0$"], "A", "Trigonometry > Trigonometric Equations > General Solutions", 70,
  r"""Step 1: Let $s=\sin x+\cos x$ and $t=\sin2x$; then $\sin x\cos x=\dfrac t2$ and the equation becomes $s+\dfrac{2(1+s)}t=7$.
Step 2: So $s(t+2)=7t-2$; squaring with $s^2=1+t$ gives $(1+t)(t+2)^2=(7t-2)^2$.
Step 3: $t(t^2-44t+36)=0$ and $t\ne0$, so $\sin^22x-44\sin2x+36=0$.
Answer: (a)""", passage="i23_sum7", pattern=LS, theme="Reducing a six-ratio equation to sin 2x")
Q(48, r"""If $\sin2x=a-b\sqrt c$, where $a$ and $b$ are natural numbers and $c$ is prime number, then what is the value of $a-b+2c$?""", ["0", "14", "21", "28"], "D", "Trigonometry > Trigonometric Equations > General Solutions", 65,
  r"""Step 1: The quadratic gives $\sin2x=22\pm8\sqrt7$; only $22-8\sqrt7$ lies in $[-1,1]$.
Step 2: $a=22$, $b=8$, $c=7$, so $a-b+2c=22-8+14=28$.
Answer: (d)""", passage="i23_sum7", pattern=LS, theme="Admissible root of the sin 2x quadratic")

P("i23_quad", "A quadratic with surd coefficients", r"""A quadratic equation is given by $\left(3+2\sqrt2\right)x^2-\left(4+2\sqrt3\right)x+\left(8+4\sqrt3\right)=0$""")
Q(49, r"""What is the HM of the roots of the equation?""", ["2", "4", r"$2\sqrt2$", r"$2\sqrt3$"], "B", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 45,
  r"""Step 1: $\mathrm{HM}=\dfrac{2\alpha\beta}{\alpha+\beta}=\dfrac{2(8+4\sqrt3)}{4+2\sqrt3}$.
Step 2: $8+4\sqrt3=2(4+2\sqrt3)$, so the HM is 4.
Answer: (b)""", passage="i23_quad", pattern=LS, theme="Harmonic mean of the roots")
Q(50, r"""What is the GM of the roots of the equation?""", [r"$\sqrt2\left(\sqrt6-\sqrt3+\sqrt2-1\right)$", r"$\sqrt2\left(\sqrt6+\sqrt3-\sqrt2-1\right)$", r"$\left(\sqrt6-\sqrt3+\sqrt2-1\right)$", r"$\left(\sqrt6+\sqrt3+\sqrt2-1\right)$"], "A", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 65,
  r"""Step 1: $3+2\sqrt2=(1+\sqrt2)^2$ and $8+4\sqrt3=2(1+\sqrt3)^2$, so $\alpha\beta=\dfrac{2(1+\sqrt3)^2}{(1+\sqrt2)^2}$.
Step 2: $\mathrm{GM}=\dfrac{\sqrt2(1+\sqrt3)}{1+\sqrt2}=\sqrt2(1+\sqrt3)(\sqrt2-1)=\sqrt2\left(\sqrt6-\sqrt3+\sqrt2-1\right)$.
Answer: (a)""", passage="i23_quad", pattern=LS, theme="Geometric mean of the roots")

P("i23_del", "A symmetric determinant in a, b, c, alpha", r"""Let $\Delta(a,b,c,\alpha)=\begin{vmatrix}a&b&a\alpha+b\\b&c&b\alpha+c\\a\alpha+b&b\alpha+c&0\end{vmatrix}$""")
Q(51, r"""If $\Delta(a,b,c,\alpha)=0$ for every $\alpha>0$, then which one of the following is correct?""", [r"$a,b,c$ are in AP", r"$a,b,c$ are in GP", r"$a,2b,c$ are in AP", r"$a,2b,c$ are in GP"], "B", "Matrices and Determinants > Determinants > Evaluation and Properties", 65,
  r"""Step 1: Replace $C_3$ by $C_3-\alpha C_1-C_2$; the third column becomes $(0,0,-(a\alpha^2+2b\alpha+c))$.
Step 2: $\Delta=-(a\alpha^2+2b\alpha+c)(ac-b^2)$.
Step 3: It vanishes for all $\alpha>0$ only if $ac=b^2$, so $a,b,c$ are in GP.
Answer: (b)""", passage="i23_del", pattern=LS, theme="Determinant vanishing for all alpha")
Q(52, r"""If $\Delta(7,4,2,\alpha)=0$, then $\alpha$ is a root of which one of the following equations?""", [r"$7x^2+4x+2=0$", r"$7x^2-4x+2=0$", r"$7x^2+8x+2=0$", r"$7x^2-8x+2=0$"], "C", "Matrices and Determinants > Determinants > Evaluation and Properties", 50,
  r"""Step 1: $\Delta=-(7\alpha^2+8\alpha+2)(14-16)=2(7\alpha^2+8\alpha+2)$.
Step 2: So $\alpha$ is a root of $7x^2+8x+2=0$.
Answer: (c)""", passage="i23_del", pattern=LS, theme="Evaluating the determinant for given values")

P("i23_mth", "Cot and tan squared", r"""Given that $m(\theta)=\cot^2\theta+n^2\tan^2\theta+2n$, where $n$ is a fixed positive real number.""")
Q(53, r"""What is the least value of $m(\theta)$?""", ["$n$", "$2n$", "$3n$", "$4n$"], "D", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 40,
  r"""Step 1: By AM-GM, $\cot^2\theta+n^2\tan^2\theta\ge2n$.
Step 2: So $m(\theta)\ge2n+2n=4n$.
Answer: (d)""", passage="i23_mth", pattern=LS, theme="AM-GM minimum of cot squared plus tan squared")
Q(54, r"""Under what condition does $m$ attain the least value?""", [r"$n=\tan^2\theta$", r"$n=\cot^2\theta$", r"$n=\sin^2\theta$", r"$n=\cos^2\theta$"], "B", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 40,
  r"""Step 1: Equality in AM-GM needs $\cot^2\theta=n^2\tan^2\theta$.
Step 2: So $\tan^4\theta=\dfrac1{n^2}$, i.e. $\tan^2\theta=\dfrac1n$ and $n=\cot^2\theta$.
Answer: (b)""", passage="i23_mth", pattern=LS, theme="Equality condition")

P("i23_quadl", "Quadrilateral from four lines", r"""A quadrilateral is formed by the lines $x=0$, $y=0$, $x+y=1$ and $6x+y=3$.""")
Q(55, r"""What is the equation of diagonal through origin?""", [r"$3x+y=0$", r"$2x+3y=0$", r"$3x-2y=0$", r"$3x+2y=0$"], "C", "Analytical Geometry > Straight Lines > Slope and Equations of a Line", 45,
  r"""Step 1: The vertices are $(0,0)$, $(\tfrac12,0)$, $\left(\tfrac25,\tfrac35\right)$ and $(0,1)$.
Step 2: The diagonal from the origin to $\left(\tfrac25,\tfrac35\right)$ is $y=\tfrac32x$, i.e. $3x-2y=0$.
Answer: (c)""", passage="i23_quadl", pattern=LS, theme="Diagonal of a quadrilateral")
Q(56, r"""What is the equation of other diagonal?""", [r"$x+2y-1=0$", r"$x-2y-1=0$", r"$2x+y+1=0$", r"$2x+y-1=0$"], "D", "Analytical Geometry > Straight Lines > Slope and Equations of a Line", 40,
  r"""Step 1: The other diagonal joins $\left(\tfrac12,0\right)$ and $(0,1)$.
Step 2: Intercept form $\dfrac x{1/2}+\dfrac y1=1$ gives $2x+y-1=0$.
Answer: (d)""", passage="i23_quadl", pattern=LS, theme="Second diagonal")

P("i23_ell", "A point on the ellipse x^2 + 4y^2 = 1", r"""$P(x,y)$ is any point on the ellipse $x^2+4y^2=1$. Let $E$, $F$ be the foci of the ellipse.""")
Q(57, r"""What is $PE+PF$ equal to?""", ["1", "2", "3", "4"], "B", "Analytical Geometry > Conic Sections > Ellipse", 25,
  r"""Step 1: The ellipse is $\dfrac{x^2}{1}+\dfrac{y^2}{1/4}=1$, so $a=1$.
Step 2: $PE+PF=2a=2$.
Answer: (b)""", passage="i23_ell", pattern=LS, theme="Focal distances sum")
Q(58, r"""Consider the following points:

1. $\left(\dfrac{\sqrt3}2,0\right)$

2. $\left(\dfrac{\sqrt3}2,\dfrac14\right)$

3. $\left(\dfrac{\sqrt3}2,-\dfrac14\right)$

Which of the above points lie on latus rectum of ellipse?""", ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", "Analytical Geometry > Conic Sections > Ellipse", 45,
  r"""Step 1: $e^2=1-\dfrac14=\dfrac34$, so the foci are $\left(\pm\dfrac{\sqrt3}2,0\right)$ and the latus rectum is $x=\dfrac{\sqrt3}2$ with $|y|\le\dfrac{b^2}a=\dfrac14$.
Step 2: All three points lie on this chord (point 1 is the focus itself).
Answer: (d)""", passage="i23_ell", pattern=LS, theme="Points on the latus rectum")

P("i23_circ", "Circle cut by the line y = x", r"""The line $y=x$ partitions the circle $(x-a)^2+y^2=a^2$ in two segments.""")
Q(59, r"""What is the area of minor segment?""", [r"$\dfrac{(\pi-2)a^2}4$", r"$\dfrac{(\pi-1)a^2}4$", r"$\dfrac{(\pi-2)a^2}2$", r"$\dfrac{(\pi-1)a^2}2$"], "A", "Analytical Geometry > Circles > Chords and Intersections", 50,
  r"""Step 1: The chord joins $(0,0)$ and $(a,a)$ and subtends $\dfrac\pi2$ at the centre $(a,0)$.
Step 2: Minor segment $=\dfrac{a^2}2\left(\dfrac\pi2-\sin\dfrac\pi2\right)=\dfrac{(\pi-2)a^2}4$.
Answer: (a)""", passage="i23_circ", pattern=LS, theme="Area of a circular segment")
Q(60, r"""What is the area of major segment?""", [r"$\dfrac{(3\pi-2)a^2}4$", r"$\dfrac{(3\pi+2)a^2}4$", r"$\dfrac{(3\pi-2)a^2}2$", r"$\dfrac{(3\pi+2)a^2}2$"], "B", "Analytical Geometry > Circles > Chords and Intersections", 40,
  r"""Step 1: Major segment $=\pi a^2-\dfrac{(\pi-2)a^2}4$.
Step 2: $=\dfrac{(3\pi+2)a^2}4$.
Answer: (b)""", passage="i23_circ", pattern=LS, theme="Complement of the minor segment")
