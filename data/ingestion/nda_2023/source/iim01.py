from qfmt import Q, P, F, W

# NDA II 2023 Mathematics, Set A (DFTK-S-MTH), English pages, Q1-60
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"

Q(1, r"""If $z\bar z=|z+\bar z|$, where $z=x+iy$, $i=\sqrt{-1}$, then the locus of $z$ is a pair of:""", ["straight lines", "rectangular hyperbolas", "parabolas", "circles"], "D",
  "Analytical Geometry > Coordinate Geometry Basics > Locus", 35,
  r"""Step 1: $z\bar z=x^2+y^2$ and $|z+\bar z|=|2x|$, so $x^2+y^2=2|x|$.
Step 2: For $x\ge0$ this is $(x-1)^2+y^2=1$ and for $x<0$ it is $(x+1)^2+y^2=1$: a pair of circles.
Answer: (d)""", theme="Locus from a modulus condition")

Q(2, r"""If $1!+3!+5!+7!+\dots+199!$ is divided by 24, what is the remainder?""", ["3", "6", "7", "9"], "C", "Algebra > Number Systems > Divisibility and Remainders", 30,
  r"""Step 1: $n!$ is divisible by 24 for $n\ge4$, so only $1!+3!$ matters.
Step 2: $1+6=7$.
Answer: (c)""", theme="Remainder of a factorial sum")

Q(3, r"""What is the value of $\sqrt{12+5i}+\sqrt{12-5i}$, where $i=\sqrt{-1}$?""", ["24", "25", r"$5\sqrt2$", r"$5(\sqrt2-1)$"], "C", "Algebra > Complex Numbers > Algebra of Complex Numbers", 45,
  r"""Step 1: $\sqrt{12\pm5i}=\dfrac{5}{\sqrt2}\pm\dfrac{i}{\sqrt2}$ (check: $\tfrac{25}2-\tfrac12=12$, $2\cdot\tfrac5{\sqrt2}\cdot\tfrac1{\sqrt2}=5$).
Step 2: The sum is $\dfrac{10}{\sqrt2}=5\sqrt2$.
Answer: (c)""", theme="Sum of square roots of conjugate complex numbers")

Q(4, r"""If $A=\begin{bmatrix}1\\2\\3\end{bmatrix}$, then what is the value of $\det(I+AA')$, where $I$ is the $3\times3$ identity matrix?""", ["15", "6", "0", "-1"], "A", "Matrices and Determinants > Determinants > Evaluation and Properties", 45,
  r"""Step 1: $AA'$ has rank 1, with eigenvalue $A'A=1+4+9=14$ and two zeros.
Step 2: $\det(I+AA')=(1+14)\cdot1\cdot1=15$.
Answer: (a)""", theme="Determinant of I plus a rank-one matrix")

Q(5, r"""If A, B and C are square matrices of order 3 and $\det(BC)=2\det(A)$, then what is the value of $\det(2A^{-1}BC)$?""", ["16", "8", "4", "2"], "A", "Matrices and Determinants > Determinants > Evaluation and Properties", 35,
  r"""Step 1: $\det(2A^{-1}BC)=2^3\cdot\dfrac{\det(BC)}{\det A}$.
Step 2: $=8\cdot2=16$.
Answer: (a)""", theme="Determinant of a scaled product")

Q(6, r"""If the $n^{th}$ term of a sequence is $\dfrac{2n+5}7$, then what is the sum of its first 140 terms?""", ["2840", "2780", "2920", "5700"], "C", "Algebra > Sequences and Series > Arithmetic Progression", 30,
  r"""Step 1: $\sum_{n=1}^{140}(2n+5)=140\cdot141+700=20440$.
Step 2: Dividing by 7 gives $2920$.
Answer: (c)""", theme="Sum of an arithmetic sequence")

Q(7, r"""Let A be a skew-symmetric matrix of order 3. What is the value of $\det(4A^4)-\det(3A^3)+\det(2A^2)-\det(A)+\det(-I)$ where I is the identity matrix of order 3?""", ["-1", "0", "1", "2"], "A", "Matrices and Determinants > Matrices > Transpose, Symmetric and Skew-symmetric", 40,
  r"""Step 1: A skew-symmetric matrix of odd order has $\det A=0$, so the first four determinants are 0.
Step 2: $\det(-I)=(-1)^3=-1$.
Answer: (a)""", theme="Determinants of powers of an odd-order skew-symmetric matrix")

Q(8, r"""If $A=\begin{bmatrix}0&3&4\\-3&0&5\\-4&-5&0\end{bmatrix}$, then which one of the following statements is correct?""",
  [r"$A^2$ is symmetric matrix with $\det(A^2)=0$.", r"$A^2$ is symmetric matrix with $\det(A^2)\ne0$.", r"$A^2$ is skew-symmetric matrix with $\det(A^2)=0$.", r"$A^2$ is skew-symmetric matrix with $\det(A^2)\ne0$."], "A",
  "Matrices and Determinants > Matrices > Transpose, Symmetric and Skew-symmetric", 40,
  r"""Step 1: $A$ is skew-symmetric of order 3, so $\det A=0$ and $\det A^2=0$.
Step 2: $(A^2)'=(A')^2=(-A)^2=A^2$, so $A^2$ is symmetric.
Answer: (a)""", theme="Square of a skew-symmetric matrix")

Q(9, r"""If $A=\begin{bmatrix}2&0&0\\0&3&0\\0&0&4\end{bmatrix}$, then which of the following statements are correct?

1. $A^n$ will always be singular for any positive integer $n$.

2. $A^n$ will always be a diagonal matrix for any positive integer $n$.

3. $A^n$ will always be a symmetric matrix for any positive integer $n$.

Select the correct answer using the code given below:""", ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "B",
  "Matrices and Determinants > Matrices > Matrix Equations and Powers", 30,
  r"""Step 1: $A^n=\mathrm{diag}(2^n,3^n,4^n)$ has determinant $24^n\ne0$, so it is non-singular and statement 1 is false.
Step 2: It is diagonal, hence symmetric: statements 2 and 3 are true.
Answer: (b)""", pattern=S3, theme="Powers of a diagonal matrix")

Q(10, r"""If $(a+b)$, $2b$, $(b+c)$ are in HP, then which one of the following is correct?""", ["a, b and c are in AP", "a - b, b - c and c - a are in AP", "a, b and c are in GP", "a - b, b - c and c - a are in GP"], "C",
  "Algebra > Sequences and Series > Special Series and Means", 45,
  r"""Step 1: $\dfrac1{a+b},\dfrac1{2b},\dfrac1{b+c}$ are in AP, so $\dfrac1{a+b}+\dfrac1{b+c}=\dfrac1b$.
Step 2: $b(a+2b+c)=(a+b)(b+c)$ simplifies to $b^2=ac$.
Answer: (c)""", theme="Harmonic progression condition")

Q(11, r"""Let $t_1,t_2,t_3\dots$ be in GP. What is $(t_1t_3\dots t_{21})^{\frac1{11}}$ equal to?""", [r"$t_{10}$", r"$t_{10}^2$", r"$t_{11}$", r"$t_{11}^2$"], "C",
  "Algebra > Sequences and Series > Geometric Progression", 40,
  r"""Step 1: The 11 odd-indexed terms multiply to $a^{11}r^{0+2+\dots+20}=a^{11}r^{110}$.
Step 2: The 11th root is $ar^{10}=t_{11}$.
Answer: (c)""", theme="Product of alternate terms of a GP")

Q(12, r"""Which one of the following is a square root of $-\sqrt{-1}$?""", [r"$1+i$", r"$\dfrac{1-i}{\sqrt2}$", r"$\dfrac{1+i}{\sqrt2}$", r"$\dfrac1{\sqrt2}i$"], "B",
  "Algebra > Complex Numbers > Algebra of Complex Numbers", 30,
  r"""Step 1: $-\sqrt{-1}=-i$.
Step 2: $\left(\dfrac{1-i}{\sqrt2}\right)^2=\dfrac{1-2i-1}2=-i$.
Answer: (b)""", theme="Square root of -i")

Q(13, r"""What is the maximum number of points of intersection of 10 circles?""", ["45", "60", "90", "120"], "C",
  "Algebra > Permutations and Combinations > Combinations", 25,
  r"""Step 1: Any two circles meet in at most 2 points.
Step 2: $2\binom{10}2=90$.
Answer: (c)""", theme="Intersection points of circles")

Q(14, r"""A set S contains $(2n+1)$ elements. There are 4096 subsets of S which contain at most $n$ elements. What is $n$ equal to?""", ["5", "6", "7", "8"], "B",
  "Algebra > Permutations and Combinations > Combinations", 40,
  r"""Step 1: Subsets with at most $n$ elements number $\sum_{k=0}^n\binom{2n+1}k=2^{2n}$ (half of $2^{2n+1}$).
Step 2: $2^{2n}=4096=2^{12}$ gives $n=6$.
Answer: (b)""", theme="Subsets of bounded size")

Q(15, r"""If $\begin{vmatrix}x^2+3x&x-1&x+3\\x+1&-2x&x-4\\x-3&x+4&3x\end{vmatrix}=ax^4+bx^3+cx^2+dx+e$, then what is the value of $e$?""", ["-1", "0", "1", "2"], "B",
  "Matrices and Determinants > Determinants > Evaluation and Properties", 40,
  r"""Step 1: $e$ is the value at $x=0$: $\begin{vmatrix}0&-1&3\\1&0&-4\\-3&4&0\end{vmatrix}$.
Step 2: Expanding, $=0-(-1)(0-12)+3(4-0)=-12+12=0$.
Answer: (b)""", theme="Constant term of a determinant polynomial")

Q(16, r"""If all elements of a third order determinant are equal to 1 or $-1$, then the value of the determinant is:""", ["0 only", "an even number but not necessarily 0", "an odd number", "0, 1 or -1"], "B",
  "Matrices and Determinants > Determinants > Evaluation and Properties", 45,
  r"""Step 1: Subtracting rows makes every entry of two rows 0 or $\pm2$, so the determinant is divisible by 4.
Step 2: The possible values are $0,\pm4$: an even number, not necessarily 0.
Answer: (b)""", theme="Determinant with entries plus or minus one")

Q(17, r"""If $A=\begin{bmatrix}2&-1&0\\-1&3&0\\1&0&1\end{bmatrix}$, then what is the value of $\det[\mathrm{adj}(\mathrm{adj}A)]$?""", ["5", "25", "125", "625"], "D",
  "Matrices and Determinants > Matrices > Adjoint and Inverse", 45,
  r"""Step 1: $\det A=1\cdot(6-1)=5$.
Step 2: $\det[\mathrm{adj}(\mathrm{adj}A)]=|A|^{(n-1)^2}=5^4=625$.
Answer: (d)""", theme="Determinant of a double adjoint")

Q(18, r"""If $A=\begin{bmatrix}1&0&0\\0&1&0\\0&0&1\end{bmatrix}$, then what is $23A^3-19A^2-4A$ equal to?""", ["Null matrix of order 3", "Identity matrix of order 3", r"$\begin{bmatrix}2&0&0\\0&2&0\\0&0&2\end{bmatrix}$", r"$\begin{bmatrix}7&0&0\\0&7&0\\0&0&7\end{bmatrix}$"], "A",
  "Matrices and Determinants > Matrices > Matrix Equations and Powers", 20,
  r"""Step 1: $A=I$, so every power is $I$.
Step 2: $23I-19I-4I=0$, the null matrix.
Answer: (a)""", theme="Polynomial in the identity matrix")

Q(19, r"""The value of the determinant of a matrix A of order 3 is 3. If C is the matrix of cofactors of the matrix A, then what is the value of determinant of $C^2$?""", ["3", "9", "81", "729"], "C",
  "Matrices and Determinants > Matrices > Adjoint and Inverse", 40,
  r"""Step 1: $\det C=|A|^{n-1}=3^2=9$.
Step 2: $\det C^2=81$.
Answer: (c)""", theme="Determinant of the cofactor matrix squared")

Q(20, r"""If $A_k=\begin{bmatrix}k-1&k\\k-2&k+1\end{bmatrix}$, then what is $\det(A_1)+\det(A_2)+\det(A_3)+\dots+\det(A_{100})$ equal to?""", ["100", "1000", "9900", "10000"], "D",
  "Matrices and Determinants > Determinants > Evaluation and Properties", 35,
  r"""Step 1: $\det A_k=(k-1)(k+1)-k(k-2)=2k-1$.
Step 2: $\sum_{k=1}^{100}(2k-1)=100^2=10000$.
Answer: (d)""", theme="Sum of determinants of a family")

Q(21, r"""The Cartesian product $A\times A$ has 16 elements among which are $(0,2)$ and $(1,3)$. Which of the following statements is/are correct?

1. It is possible to determine set A.

2. $A\times A$ contains the element $(3,2)$.

Select the correct answer using the code given below:""", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C",
  "Algebra > Sets, Relations and Functions > Relations", 40,
  r"""Step 1: $|A|=4$ and $A\ni0,1,2,3$, so $A=\{0,1,2,3\}$: statement 1 is true.
Step 2: $3,2\in A$, so $(3,2)\in A\times A$: statement 2 is true.
Answer: (c)""", pattern=S2, theme="Set recovered from its Cartesian square")

Q(22, r"""Let $A=\{1,2,3,\dots,20\}$. Define a relation R from A to A by $R=\{(x,y):4x-3y=1\}$, where $x,y\in A$. Which of the following statements is/are correct?

1. The domain of R is $\{1,4,7,10,13,16\}$.

2. The range of R is $\{1,5,9,13,17\}$.

3. The range of R is equal to codomain of R.

Select the correct answer using the code given below:""", ["1 only", "2 only", "1 and 2", "2 and 3"], "B",
  "Algebra > Sets, Relations and Functions > Relations", 40,
  r"""Step 1: $y=\dfrac{4x-1}3$ is an integer in $A$ for $x=1,4,7,10,13$ giving $y=1,5,9,13,17$. For $x=16$, $y=21\notin A$.
Step 2: So statement 1 is false, statement 2 is true, and the range is not all of $A$ so statement 3 is false.
Answer: (b)""", pattern=S3, theme="Domain and range of a linear relation")

Q(23, r"""Consider the following statements:

1. The relation $f$ defined by $f(x)=\begin{cases}x^3,&0\le x\le2\\4x,&2\le x\le8\end{cases}$ is a function.

2. The relation $g$ defined by $g(x)=\begin{cases}x^2,&0\le x\le4\\3x,&4\le x\le8\end{cases}$ is a function.

Which of the statements given above is/are correct?""", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A",
  "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 40,
  r"""Step 1: At $x=2$, $2^3=8=4\cdot2$, so $f$ assigns one value: it is a function.
Step 2: At $x=4$, $4^2=16\ne12=3\cdot4$, so $g$ gives two values: not a function.
Answer: (a)""", pattern=S2, theme="Well-definedness at a common point")

Q(24, r"""Consider the following statements:

1. $A=(A\cup B)\cup(A-B)$

2. $A\cup(B-A)=(A\cup B)$

3. $B=(A\cup B)-(A-B)$

Which of the statements given above are correct?""", ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "B",
  "Algebra > Sets, Relations and Functions > Sets and Venn Diagrams", 35,
  r"""Step 1: $(A\cup B)\cup(A-B)=A\cup B\ne A$ in general, so statement 1 is false.
Step 2: $A\cup(B-A)=A\cup B$ is true, and removing $A-B$ from $A\cup B$ leaves $B$, so statement 3 is true.
Answer: (b)""", pattern=S3, theme="Set identities")

Q(25, r"""A function satisfies $f(x-y)=\dfrac{f(x)}{f(y)}$, where $f(y)\ne0$. If $f(1)=0.5$, then what is $f(2)+f(3)+f(4)+f(5)+f(6)$ equal to?""", [r"$\dfrac{15}{32}$", r"$\dfrac{17}{32}$", r"$\dfrac{29}{64}$", r"$\dfrac{31}{64}$"], "D",
  "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 45,
  r"""Step 1: $f(x-y)f(y)=f(x)$ means $f(a+b)=f(a)f(b)$, so $f(n)=\left(\tfrac12\right)^n$.
Step 2: The sum is $\tfrac14+\tfrac18+\tfrac1{16}+\tfrac1{32}+\tfrac1{64}=\dfrac{31}{64}$.
Answer: (d)""", theme="Functional equation f(x-y) = f(x)/f(y)")

Q(26, r"""What is $2\cot\left(\dfrac12\cos^{-1}\dfrac{\sqrt5}3\right)$ equal to?""", ["-1", "1", r"$3+\sqrt5$", r"$3-\sqrt5$"], "C",
  "Trigonometry > Inverse Trigonometric Functions > Identities and Simplification", 45,
  r"""Step 1: Let $2\theta=\cos^{-1}\dfrac{\sqrt5}3$, so $\cos2\theta=\dfrac{\sqrt5}3$ and $\sin2\theta=\dfrac23$.
Step 2: $\cot\theta=\dfrac{1+\cos2\theta}{\sin2\theta}=\dfrac{3+\sqrt5}2$, so $2\cot\theta=3+\sqrt5$.
Answer: (c)""", theme="Cotangent of half an inverse cosine")

Q(27, r"""If $\sec^{-1}p-\operatorname{cosec}^{-1}q=0$, where $p>0$, $q>0$; then what is the value of $p^{-2}+q^{-2}$?""", ["1", "2", r"$\dfrac12$", r"$\dfrac1{2\sqrt2}$"], "A",
  "Trigonometry > Inverse Trigonometric Functions > Identities and Simplification", 35,
  r"""Step 1: Let both equal $\theta$: $p=\sec\theta$, $q=\operatorname{cosec}\theta$.
Step 2: $p^{-2}+q^{-2}=\cos^2\theta+\sin^2\theta=1$.
Answer: (a)""", theme="Equal inverse secant and cosecant")

Q(28, r"""What is $1+\sin^2\left(\cos^{-1}\left(\dfrac3{\sqrt{17}}\right)\right)$ equal to?""", [r"$\dfrac{25}{17}$", r"$\dfrac8{17}$", r"$\dfrac9{17}$", r"$\dfrac{47}{17}$"], "A",
  "Trigonometry > Inverse Trigonometric Functions > Principal Values", 25,
  r"""Step 1: If $\cos\phi=\dfrac3{\sqrt{17}}$ then $\sin^2\phi=1-\dfrac9{17}=\dfrac8{17}$.
Step 2: $1+\dfrac8{17}=\dfrac{25}{17}$.
Answer: (a)""", theme="Sine squared of an inverse cosine")

Q(29, r"""If $\tan(\pi\cos\theta)=\cot(\pi\sin\theta)$, $0<\theta<\dfrac\pi2$; then what is the value of $8\sin^2\left(\theta+\dfrac\pi4\right)$?""", ["16", "2", "1", r"$\dfrac12$"], "C",
  "Trigonometry > Trigonometric Equations > General Solutions", 50,
  r"""Step 1: $\tan A=\cot B$ gives $A+B=\dfrac\pi2$ for the principal case, so $\cos\theta+\sin\theta=\dfrac12$.
Step 2: $\sqrt2\sin\left(\theta+\dfrac\pi4\right)=\dfrac12$, so $\sin^2\left(\theta+\dfrac\pi4\right)=\dfrac18$ and $8\sin^2(\cdot)=1$.
Answer: (c)""", theme="tan A = cot B condition")

Q(30, r"""If $\tan\alpha=\dfrac17$, $\sin\beta=\dfrac1{\sqrt{10}}$; $0<\alpha,\beta<\dfrac\pi2$, then what is the value of $\cos(\alpha+2\beta)$?""", [r"$-\dfrac12$", r"$-\dfrac1{\sqrt2}$", r"$\dfrac1{\sqrt2}$", r"$\dfrac12$"], "C",
  "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 45,
  r"""Step 1: $\tan\beta=\dfrac13$, so $\tan2\beta=\dfrac{2/3}{1-1/9}=\dfrac34$.
Step 2: $\tan(\alpha+2\beta)=\dfrac{\frac17+\frac34}{1-\frac3{28}}=1$, so $\alpha+2\beta=\dfrac\pi4$ and the cosine is $\dfrac1{\sqrt2}$.
Answer: (c)""", theme="Cosine of a compound angle from tangents")

P("ii23_q4", "Quartic equation (1-x)^4 + (5-x)^4 = 82", r"""Consider the equation $(1-x)^4+(5-x)^4=82$.""")
Q(31, r"""What is the number of real roots of the equation?""", ["0", "2", "4", "8"], "B", "Algebra > Quadratic Equations and Inequalities > Nature of Roots", 50,
  r"""Step 1: Put $t=x-3$: $(t+2)^4+(t-2)^4=82$ gives $t^4+24t^2-25=0$.
Step 2: $(t^2-1)(t^2+25)=0$; real roots need $t^2=1$, so $x=2,4$: two real roots.
Answer: (b)""", passage="ii23_q4", pattern=LS, theme="Real roots of a symmetric quartic")
Q(32, r"""What is the sum of all the roots of the equation?""", ["24", "12", "10", "6"], "B", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 40,
  r"""Step 1: With $t=x-3$ the four roots are $t=\pm1,\pm5i$, which sum to 0.
Step 2: The sum of the $x$-roots is $4\times3=12$.
Answer: (b)""", passage="ii23_q4", pattern=LS, theme="Sum of all roots including complex ones")

P("ii23_cub", "Two equations in z", r"""Consider equation-I: $z^3+2z^2+2z+1=0$ and equation-II: $z^{1985}+z^{100}+1=0$.""")
Q(33, r"""What are the roots of equation-I?""", [r"$1,\omega,\omega^2$", r"$-1,\omega,\omega^2$", r"$1,-\omega,\omega^2$", r"$-1,-\omega,-\omega^2$"], "B", "Algebra > Complex Numbers > Cube Roots of Unity", 35,
  r"""Step 1: $z=-1$ works, and $z^3+2z^2+2z+1=(z+1)(z^2+z+1)$.
Step 2: The roots are $-1,\omega,\omega^2$.
Answer: (b)""", passage="ii23_cub", pattern=LS, theme="Factorising a cubic with cube roots of unity")
Q(34, r"""Which one of the following is a root of equation-II?""", ["-1", r"$-\omega$", r"$-\omega^2$", r"$\omega$"], "D", "Algebra > Complex Numbers > Cube Roots of Unity", 45,
  r"""Step 1: $1985\equiv2$ and $100\equiv1\pmod 3$, so $\omega^{1985}+\omega^{100}+1=\omega^2+\omega+1=0$.
Step 2: $-1$ gives $-1+1+1=1\ne0$, and $-\omega,-\omega^2$ do not work.
Answer: (d)""", passage="ii23_cub", pattern=LS, theme="High powers of cube roots of unity")
Q(35, r"""What is the number of common roots of equation-I and equation-II?""", ["0", "1", "2", "3"], "C", "Algebra > Complex Numbers > Cube Roots of Unity", 50,
  r"""Step 1: Equation-I has roots $-1,\omega,\omega^2$; $-1$ fails equation-II.
Step 2: $\omega$ works, and for $\omega^2$: $(\omega^2)^{1985}=\omega$ and $(\omega^2)^{100}=\omega^2$, so the sum with 1 is 0. Two common roots.
Answer: (c)""", passage="ii23_cub", pattern=LS, theme="Common roots")

P("ii23_qd", "A quadratic with parameters a, b, c", r"""A quadratic equation is given by $(a+b)x^2-(a+b+c)x+k=0$, where $a,b,c$ are real.""")
Q(36, r"""If $k=\dfrac c2$, $(c\ne0)$, then the roots of the equation are:""", ["Real and equal", "Real and unequal", r"Real iff $a>c$", "Complex but not real"], "B", "Algebra > Quadratic Equations and Inequalities > Nature of Roots", 45,
  r"""Step 1: $D=(a+b+c)^2-2c(a+b)=(a+b)^2+c^2$.
Step 2: This is positive for $c\ne0$, so the roots are real and unequal.
Answer: (b)""", passage="ii23_qd", pattern=LS, theme="Discriminant as a sum of squares")
Q(37, r"""If $k=c$, then the roots of the equation are:""", [r"$\dfrac{a+c}{a+b}$ and $\dfrac b{a+b}$", r"$\dfrac{a+c}{a+b}$ and $-\dfrac b{a+b}$", r"$1$ and $\dfrac c{a+b}$", r"$-1$ and $-\dfrac c{a+b}$"], "C", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 40,
  r"""Step 1: With $k=c$, $x=1$ gives $(a+b)-(a+b+c)+c=0$.
Step 2: The other root is $\dfrac{c}{a+b}$ (product of roots over leading coefficient).
Answer: (c)""", passage="ii23_qd", pattern=LS, theme="A root by inspection")

P("ii23_bin", "Binomial coefficients T_r", r"""Let $(1+x)^n=1+T_1x+T_2x^2+T_3x^3+\dots+T_nx^n$.""")
Q(38, r"""What is $T_1+2T_2+3T_3+\dots+nT_n$ equal to?""", ["0", "1", r"$2^n$", r"$n2^{n-1}$"], "D", "Algebra > Binomial Theorem > Coefficients and Middle Terms", 40,
  r"""Step 1: Differentiate $(1+x)^n$: $n(1+x)^{n-1}=T_1+2T_2x+\dots+nT_nx^{n-1}$.
Step 2: Put $x=1$: the sum is $n2^{n-1}$.
Answer: (d)""", passage="ii23_bin", pattern=LS, theme="Sum of r times binomial coefficients")
Q(39, r"""What is $1-T_1+2T_2-3T_3+\dots+(-1)^nnT_n$ equal to?""", ["0", r"$-2^{n-1}$", r"$n2^{n-1}$", "1"], "D", "Algebra > Binomial Theorem > Coefficients and Middle Terms", 55,
  r"""Step 1: Put $x=-1$ in $n(1+x)^{n-1}=T_1+2T_2x+\dots+nT_nx^{n-1}$: for $n\ge2$ the left side is 0, so $T_1-2T_2+3T_3-\dots=0$.
Step 2: Hence $-T_1+2T_2-3T_3+\dots+(-1)^nnT_n=0$ and the expression equals 1 (for $n\ge2$).
Answer: (d)""", passage="ii23_bin", pattern=LS, theme="Alternating sum of r times binomial coefficients")
Q(40, r"""What is $T_1+T_2+T_3+\dots+T_n$ equal to?""", [r"$2^n$", r"$2^n-1$", r"$2^{n-1}$", r"$2^n+1$"], "B", "Algebra > Binomial Theorem > Coefficients and Middle Terms", 20,
  r"""Step 1: $1+T_1+\dots+T_n=2^n$ at $x=1$.
Step 2: So $T_1+\dots+T_n=2^n-1$.
Answer: (b)""", passage="ii23_bin", pattern=LS, theme="Sum of binomial coefficients without the first")

P("ii23_gof", "Composition f and g", r"""Let $f(x)=x^2-1$ and $g\circ f(x)=x-\sqrt x+1$.""")
Q(41, r"""Which one of the following is a possible expression for $g(x)$?""", [r"$\sqrt{x+1}-\sqrt[4]{x+1}$", r"$\sqrt{x+1}-\sqrt[4]{x+1}+1$", r"$\sqrt{x+1}+\sqrt[4]{x+1}$", r"$x+1-\sqrt{x+1}+1$"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 50,
  r"""Step 1: $g(x^2-1)=x-\sqrt x+1$; let $u=x^2-1$, so $x=\sqrt{u+1}$.
Step 2: $g(u)=\sqrt{u+1}-\sqrt[4]{u+1}+1$.
Answer: (b)""", passage="ii23_gof", pattern=LS, theme="Recovering g from g o f")
Q(42, r"""What is $g(15)$ equal to?""", ["1", "2", "3", "4"], "C", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 30,
  r"""Step 1: $g(15)=\sqrt{16}-\sqrt[4]{16}+1$.
Step 2: $=4-2+1=3$.
Answer: (c)""", passage="ii23_gof", pattern=LS, theme="Evaluating the recovered g")

P("ii23_f2", "Functional equation with 1/x", r"""Let a function $f$ be defined on $\mathbb R-\{0\}$ and $2f(x)+f\left(\dfrac1x\right)=x+3$.""")
Q(43, r"""What is $f(0.5)$ equal to?""", [r"$\dfrac12$", r"$\dfrac23$", "1", "2"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 45,
  r"""Step 1: Replacing $x$ by $\dfrac1x$: $2f\left(\tfrac1x\right)+f(x)=\dfrac1x+3$. Eliminating gives $f(x)=\dfrac{2x+3-\frac1x}3$.
Step 2: $f(0.5)=\dfrac{1+3-2}3=\dfrac23$.
Answer: (b)""", passage="ii23_f2", pattern=LS, theme="Solving a functional equation with x and 1/x")
Q(44, r"""If $f$ is differentiable, then what is $f'(0.5)$ equal to?""", [r"$\dfrac14$", r"$\dfrac23$", "2", "4"], "C", "Differential Calculus > Differentiation > Standard Derivatives and Rules", 40,
  r"""Step 1: $f'(x)=\dfrac13\left(2+\dfrac1{x^2}\right)$.
Step 2: $f'(0.5)=\dfrac{2+4}3=2$.
Answer: (c)""", passage="ii23_f2", pattern=LS, theme="Derivative of the solved function")

P("ii23_d3", "A 3x3 determinant function", r"""A function is defined by $f(x)=\begin{vmatrix}x+1&2&3\\2&x+4&6\\3&6&x+9\end{vmatrix}$.""")
Q(45, r"""The function is decreasing on:""", [r"$\left[-\dfrac{28}3,0\right]$", r"$\left[0,\dfrac{28}3\right]$", r"$\left[0,\dfrac{50}3\right]$", r"$\left[0,\dfrac{56}3\right]$"], "A", "Differential Calculus > Applications of Derivatives > Increasing and Decreasing Functions", 55,
  r"""Step 1: The matrix is $xI+vv^T$ with $v=(1,2,3)$, so $f(x)=x^2(x+14)=x^3+14x^2$.
Step 2: $f'(x)=x(3x+28)<0$ for $-\dfrac{28}3<x<0$, so $f$ decreases on $\left[-\dfrac{28}3,0\right]$.
Answer: (a)""", passage="ii23_d3", pattern=LS, theme="Monotonicity of a determinant polynomial")
Q(46, r"""The function attains local minimum value at:""", [r"$x=-\dfrac{28}3$", r"$x=-1$", r"$x=0$", r"$x=\dfrac{28}3$"], "C", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 40,
  r"""Step 1: $f'(x)=x(3x+28)$ changes from negative to positive at $x=0$.
Step 2: So $x=0$ is the local minimum (and $x=-\dfrac{28}3$ is a local maximum).
Answer: (c)""", passage="ii23_d3", pattern=LS, theme="Local minimum of a cubic")

P("ii23_el", "Ellipse constraint", r"""Given that $4x^2+y^2=9$.""")
Q(47, r"""What is the maximum value of $y$?""", [r"$\dfrac32$", "3", "4", "6"], "B", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 25,
  r"""Step 1: $y^2=9-4x^2\le9$.
Step 2: The maximum $y$ is 3 at $x=0$.
Answer: (b)""", passage="ii23_el", pattern=LS, theme="Maximum of y on an ellipse")
Q(48, r"""What is the maximum value of $xy$?""", [r"$\dfrac94$", r"$\dfrac32$", r"$\dfrac49$", r"$\dfrac23$"], "A", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 45,
  r"""Step 1: By AM-GM, $9=4x^2+y^2\ge2\cdot2xy=4xy$.
Step 2: So $xy\le\dfrac94$, attained at $y=2x$.
Answer: (a)""", passage="ii23_el", pattern=LS, theme="Maximum of a product under a quadratic constraint")

P("ii23_pi", "Function pi + sin^2 x", r"""A function is defined by $f(x)=\pi+\sin^2x$.""")
Q(49, r"""What is the range of the function?""", ["[0, 1]", r"$[\pi,\pi+1]$", r"$[\pi-1,\pi+1]$", r"$[\pi-1,\pi-1]$"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 20,
  r"""Step 1: $0\le\sin^2x\le1$.
Step 2: The range is $[\pi,\pi+1]$.
Answer: (b)""", passage="ii23_pi", pattern=LS, theme="Range of pi plus sine squared")
Q(50, r"""What is the period of the function?""", [r"$2\pi$", r"$\pi$", r"$\dfrac\pi2$", "The function is non-periodic"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 25,
  r"""Step 1: $\sin^2x=\dfrac{1-\cos2x}2$ has period $\pi$.
Step 2: Adding the constant $\pi$ does not change it.
Answer: (b)""", passage="ii23_pi", pattern=LS, theme="Period of sine squared")

P("ii23_par", "Parabola from a differential equation", r"""A parabola passes through $(1,2)$ and satisfies the differential equation $\dfrac{dy}{dx}=\dfrac{2y}x$, $x>0$, $y>0$.""")
Q(51, r"""What is the directrix of the parabola?""", [r"$y=-\dfrac18$", r"$y=\dfrac18$", r"$x=-\dfrac18$", r"$x=\dfrac18$"], "A", "Analytical Geometry > Conic Sections > Parabola", 50,
  r"""Step 1: Solving gives $y=cx^2$ and $2=c$, so $y=2x^2$, i.e. $x^2=\dfrac y2$.
Step 2: $4a=\dfrac12$ gives $a=\dfrac18$, and the directrix is $y=-\dfrac18$.
Answer: (a)""", passage="ii23_par", pattern=LS, theme="Directrix of y = 2x^2")
Q(52, r"""What is the length of latus rectum of the parabola?""", ["1", r"$\dfrac12$", r"$\dfrac14$", r"$\dfrac18$"], "B", "Analytical Geometry > Conic Sections > Parabola", 30,
  r"""Step 1: For $x^2=\dfrac y2$, $4a=\dfrac12$.
Step 2: The latus rectum has length $4a=\dfrac12$.
Answer: (b)""", passage="ii23_par", pattern=LS, theme="Latus rectum of y = 2x^2")

P("ii23_ab", "Function with powers a^(x-1) and b^(x-1)", r"""Let $f(x)=\dfrac{a^{x-1}+b^{x-1}}2$ and $g(x)=x-1$.""")
Q(53, r"""What is $\displaystyle\lim_{x\to1}\dfrac{f(x)-1}{g(x)}$ equal to?""", [r"$\dfrac{\ln(ab)}4$", r"$\dfrac{\ln(ab)}2$", r"$\ln(ab)$", r"$2\ln(ab)$"], "B", "Differential Calculus > Limits and Continuity > Limits", 40,
  r"""Step 1: $f(1)=1$, so the limit is $f'(1)$.
Step 2: $f'(1)=\dfrac{\ln a+\ln b}2=\dfrac{\ln(ab)}2$.
Answer: (b)""", passage="ii23_ab", pattern=LS, theme="Derivative as a limit")
Q(54, r"""What is $\displaystyle\lim_{x\to1}f(x)^{\frac1{g(x)}}$ equal to?""", [r"$\sqrt{ab}$", "ab", "2ab", r"$\dfrac{\sqrt{ab}}2$"], "A", "Differential Calculus > Limits and Continuity > Limits", 50,
  r"""Step 1: The limit has the form $1^\infty$, equal to $\exp\left(\lim\dfrac{f(x)-1}{g(x)}\right)$.
Step 2: $=\exp\left(\dfrac{\ln(ab)}2\right)=\sqrt{ab}$.
Answer: (a)""", passage="ii23_ab", pattern=LS, theme="The 1-to-the-infinity form")

P("ii23_rt", "Sum of square roots", r"""Let $f(x)=\sqrt{2-x}+\sqrt{2+x}$.""")
Q(55, r"""What is the domain of the function?""", ["(-2, 2)", "[-2, 2]", "R - (-2, 2)", "R - [-2, 2]"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 25,
  r"""Step 1: Both radicands need $2-x\ge0$ and $2+x\ge0$.
Step 2: The domain is $[-2,2]$.
Answer: (b)""", passage="ii23_rt", pattern=LS, theme="Domain of a sum of square roots")
Q(56, r"""What is the greatest value of the function?""", [r"$\sqrt3$", r"$\sqrt6$", r"$\sqrt8$", "4"], "C", "Differential Calculus > Applications of Derivatives > Maxima and Minima", 45,
  r"""Step 1: $f^2=4+2\sqrt{4-x^2}\le8$.
Step 2: The greatest value is $\sqrt8$ at $x=0$.
Answer: (c)""", passage="ii23_rt", pattern=LS, theme="Maximum of a sum of square roots")

P("ii23_hfg", "Ratio with the greatest integer function", r"""Let $f(x)=|x|$ and $g(x)=[x]-1$, where $[\cdot]$ is the greatest integer function. Let $h(x)=\dfrac{f(g(x))}{g(f(x))}$.""")
Q(57, r"""What is $\displaystyle\lim_{x\to0+}h(x)$ equal to?""", ["-2", "-1", "0", "1"], "B", "Differential Calculus > Limits and Continuity > Limits", 55,
  r"""Step 1: For small $x>0$: $g(x)=-1$, so $f(g(x))=1$; and $f(x)=x\in(0,1)$, so $g(f(x))=0-1=-1$.
Step 2: $h(x)=\dfrac1{-1}=-1$.
Answer: (b)""", passage="ii23_hfg", pattern=LS, theme="Right-hand limit with the greatest integer function")
Q(58, r"""What is $\displaystyle\lim_{x\to0-}h(x)$ equal to?""", ["-2", "-1", "0", "2"], "A", "Differential Calculus > Limits and Continuity > Limits", 55,
  r"""Step 1: For small $x<0$: $g(x)=-1-1=-2$, so $f(g(x))=2$; and $f(x)=|x|\in(0,1)$, so $g(f(x))=-1$.
Step 2: $h(x)=\dfrac2{-1}=-2$.
Answer: (a)""", passage="ii23_hfg", pattern=LS, theme="Left-hand limit with the greatest integer function")

P("ii23_cont", "Continuity at x = 3", r"""Let $f(x)=\begin{cases}\dfrac{x-3}{|x-3|}+a,&x<3\\a-b,&x=3\\\dfrac{x-3}{|x-3|}+b,&x>3\end{cases}$ and $f(x)$ be continuous at $x=3$.""")
Q(59, r"""What is the value of $a$?""", ["-1", "1", "2", "3"], "D", "Differential Calculus > Limits and Continuity > Continuity", 45,
  r"""Step 1: Left limit $=-1+a$, right limit $=1+b$, value $=a-b$. Equating left limit and value gives $b=1$.
Step 2: Equating right limit and value gives $a=1+2b=3$.
Answer: (d)""", passage="ii23_cont", pattern=LS, theme="Continuity with a sign function")
Q(60, r"""What is the value of $b$?""", ["-1", "1", "2", "3"], "B", "Differential Calculus > Limits and Continuity > Continuity", 40,
  r"""Step 1: Continuity from the left: $-1+a=a-b$.
Step 2: So $b=1$.
Answer: (b)""", passage="ii23_cont", pattern=LS, theme="Second constant from continuity")

F(29, "No theta in (0, pi/2) satisfies cos+sin = 1/2, but the formal answer is 1")
