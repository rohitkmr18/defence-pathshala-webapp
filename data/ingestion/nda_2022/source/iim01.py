from qfmt import Q, P, F, W

# NDA II 2022 Mathematics, Set A (DFRG-S-MTH), English pages, Q1-36
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"
CODE = "\n\nSelect the correct answer using the code given below:"
WHICH = "\n\nWhich of the statements given above is/are correct?"
STD4 = ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]
CNT = "Algebra > Permutations and Combinations > Counting Principles"
PRM = "Algebra > Permutations and Combinations > Permutations"
BIN = "Algebra > Binomial Theorem > Coefficients and Middle Terms"
FUN = "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse"
REL = "Algebra > Sets, Relations and Functions > Relations"
SET = "Algebra > Sets, Relations and Functions > Sets and Venn Diagrams"
QRC = "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients"
APN = "Algebra > Sequences and Series > Arithmetic Progression"
GPN = "Algebra > Sequences and Series > Geometric Progression"
MCF = "Matrices and Determinants > Determinants > Minors and Cofactors"
DET = "Matrices and Determinants > Determinants > Evaluation and Properties"
MAI = "Matrices and Determinants > Matrices > Adjoint and Inverse"
MTO = "Matrices and Determinants > Matrices > Types and Operations"

Q(1, r"""How many four-digit natural numbers are there such that all of the digits are odd?""", ["625", "400", "196", "120"], "A", CNT, 15,
  r"""Step 1: Each of the 4 places can hold any one of the odd digits 1, 3, 5, 7, 9.
Step 2: The count is $5^4=625$.
Answer: (a)""", theme="Four-digit numbers with all odd digits")

Q(2, r"""What is $\displaystyle\sum_{r=0}^{n}2^rC(n,r)$ equal to?""", [r"$2^n$", r"$3^n$", r"$2^{2n}$", r"$3^{2n}$"], "B", BIN, 15,
  r"""Step 1: $\sum_{r=0}^n C(n,r)2^r=(1+2)^n$ by the binomial theorem.
Step 2: This equals $3^n$.
Answer: (b)""", theme="Binomial sum with powers of 2")

Q(3, r"""If different permutations of the letters of the word 'MATHEMATICS' are listed as in a dictionary, how many words (with or without meaning) are there in the list before the first word that starts with $C$?""",
  ["302400", "403600", "907200", "1814400"], "C", PRM, 40,
  r"""Step 1: The letters in alphabetical order are A, C, E, H, I, M, S, T, so every word before the first word starting with C starts with A.
Step 2: Fix one A; the other 10 letters include M twice and T twice, giving $\dfrac{10!}{2!\,2!}=907200$ words.
Answer: (c)""", theme="Dictionary rank of a word with repeated letters")

Q(4, r"""Consider the following statements:

1. If $f$ is the subset of $Z\times Z$ defined by $f=\{(xy,x-y);\,x,y\in Z\}$, then $f$ is a function from $Z$ to $Z$.

2. If $f$ is the subset of $N\times N$ defined by $f=\{(xy,x+y);\,x,y\in N\}$, then $f$ is a function from $N$ to $N$.""" + WHICH,
  STD4, "D", FUN, 35,
  r"""Step 1: In statement 1, $x=0,y=1$ gives $(0,-1)$ and $x=1,y=0$ gives $(0,1)$, so 0 has two images; not a function.
Step 2: In statement 2, $xy=4$ arises from $(1,4)$ and $(2,2)$, giving the images 5 and 4, so it is not a function either.
Answer: (d)""", pattern=S2, theme="Whether a rule defines a function")

Q(5, r"""Consider the determinant $\Delta=\begin{vmatrix}a_{11}&a_{12}&a_{13}\\a_{21}&a_{22}&a_{23}\\a_{31}&a_{32}&a_{33}\end{vmatrix}$.

If $a_{13}=yz$, $a_{23}=zx$, $a_{33}=xy$ and the minors of $a_{13}$, $a_{23}$, $a_{33}$ are respectively $(z-y)$, $(z-x)$, $(y-x)$, then what is the value of $\Delta$?""",
  [r"$(z-y)(z-x)(y-x)$", r"$(x-y)(y-z)(x-z)$", r"$(x-y)(z-x)(y-z)(x+y+z)$", r"$(xy+yz+zx)(x+y+z)$"], "A", MCF, 45,
  r"""Step 1: Expand along the third column with cofactor signs $+,-,+$: $\Delta=yz(z-y)-zx(z-x)+xy(y-x)$.
Step 2: Expanding and factorising gives $\Delta=-(x-y)(x-z)(y-z)=(z-y)(z-x)(y-x)$.
Answer: (a)""", theme="Determinant from third-column entries and minors")

Q(6, r"""If $A=\begin{pmatrix}1&0&0\\0&\cos\theta&\sin\theta\\0&\sin\theta&-\cos\theta\end{pmatrix}$, then which of the following are correct?

1. $A+\operatorname{adj}A$ is a null matrix

2. $A^{-1}+\operatorname{adj}A$ is a null matrix

3. $A-A^{-1}$ is a null matrix""" + CODE,
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", MAI, 40,
  r"""Step 1: $A$ is symmetric and orthogonal, so $A^2=I$ and $A^{-1}=A$; also $|A|=-\cos^2\theta-\sin^2\theta=-1$.
Step 2: $\operatorname{adj}A=|A|A^{-1}=-A$, so $A+\operatorname{adj}A=0$ (1), $A^{-1}+\operatorname{adj}A=A-A=0$ (2) and $A-A^{-1}=0$ (3).
Answer: (d)""", pattern=S3, theme="Adjoint and inverse of an orthogonal matrix")

Q(7, r"""If $X$ is a matrix of order $3\times3$, $Y$ is a matrix of order $2\times3$ and $Z$ is a matrix of order $3\times2$, then which of the following are correct?

1. $(ZY)X$ is a square matrix having 9 entries.

2. $Y(XZ)$ is a square matrix having 4 entries.

3. $X(YZ)$ is not defined.""" + CODE,
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", MTO, 30,
  r"""Step 1: $ZY$ is $3\times3$, so $(ZY)X$ is $3\times3$ with 9 entries (1 true).
Step 2: $XZ$ is $3\times2$, so $Y(XZ)$ is $2\times2$ with 4 entries (2 true).
Step 3: $YZ$ is $2\times2$ and $X$ is $3\times3$, so $X(YZ)$ is not defined (3 true).
Answer: (d)""", pattern=S3, theme="Orders of matrix products")

Q(8, r"""For how many quadratic equations, the sum of roots is equal to the product of roots?""", ["0", "1", "2", "Infinitely many"], "D", QRC, 25,
  r"""Step 1: For $ax^2+bx+c=0$ the condition is $-b/a=c/a$, i.e. $c=-b$.
Step 2: Any $a\ne0$ and any $b$ with $c=-b$ works, so there are infinitely many such equations.
Answer: (d)""", theme="Sum of roots equal to product of roots")

Q(9, r"""Consider the following statements:

1. The set of all irrational numbers between $\sqrt2$ and $\sqrt5$ is an infinite set.

2. The set of all odd integers less than 100 is a finite set.""" + WHICH,
  STD4, "A", SET, 15,
  r"""Step 1: Between any two real numbers there are infinitely many irrationals, so statement 1 is true.
Step 2: The odd integers less than 100 include $99,97,\dots,-1,-3,\dots$ without end, so the set is infinite and statement 2 is false.
Answer: (a)""", pattern=S2, theme="Finite and infinite sets")

Q(10, r"""Consider the following statements:

1. $2+4+6+\dots+2n=n^2+n$

2. The expression $n^2+n+41$ always gives a prime number for every natural number $n$""" + "\n\nWhich of the above statements is/are correct?",
  STD4, "A", APN, 25,
  r"""Step 1: $2+4+\dots+2n=2\cdot\dfrac{n(n+1)}2=n^2+n$, so statement 1 is true.
Step 2: For $n=40$, $n^2+n+41=1681=41^2$, which is not prime, so statement 2 is false.
Answer: (a)""", pattern=S2, theme="Sum of even numbers and a prime-generating polynomial")

Q(11, r"""Let $p,q\,(p>q)$ be the roots of the quadratic equation $x^2+bx+c=0$ where $c>0$. If $p^2+q^2-11pq=0$, then what is $p-q$ equal to?""",
  [r"$3\sqrt c$", r"$3c$", r"$9\sqrt c$", r"$9c$"], "A", QRC, 40,
  r"""Step 1: $p^2+q^2=11pq$ gives $(p+q)^2=13pq$, i.e. $b^2=13c$.
Step 2: $(p-q)^2=(p+q)^2-4pq=b^2-4c=9c$, and $p>q$ so $p-q=3\sqrt c$.
Answer: (a)""", theme="Difference of roots from a symmetric condition")

Q(12, r"""What is the diameter of a circle inscribed in a regular polygon of 12 sides, each of length 1 cm?""",
  [r"$1+\sqrt2$ cm", r"$2+\sqrt2$ cm", r"$2+\sqrt3$ cm", r"$3+\sqrt3$ cm"], "C",
  "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 45,
  r"""Step 1: The inradius of a regular $n$-gon of side $s$ is $r=\dfrac s2\cot\dfrac{\pi}{n}$, so $r=\dfrac12\cot15^\circ$.
Step 2: $\cot15^\circ=2+\sqrt3$, so the diameter is $2r=2+\sqrt3$ cm.
Answer: (c)""", theme="Inradius of a regular dodecagon")

Q(13, r"""Let $A=\{7,8,9,10,11,12,13,14,15,16\}$ and let $f:A\to N$ be defined by $f(x)=$ the highest prime factor of $x$. How many elements are there in the range of $f$?""",
  ["4", "5", "6", "7"], "C", FUN, 25,
  r"""Step 1: The highest prime factors are $7\to7,\ 8\to2,\ 9\to3,\ 10\to5,\ 11\to11,\ 12\to3,\ 13\to13,\ 14\to7,\ 15\to5,\ 16\to2$.
Step 2: The distinct values are $\{2,3,5,7,11,13\}$, six in all.
Answer: (c)""", theme="Range of a highest-prime-factor function")

Q(14, r"""Let $R$ be a relation from $N$ to $N$ defined by $R=\{(x,y):x,y\in N\text{ and }x^2=y^3\}$. Which of the following are *not* correct?

1. $(x,x)\in R$ for all $x\in N$

2. $(x,y)\in R\Rightarrow(y,x)\in R$

3. $(x,y)\in R$ and $(y,z)\in R\Rightarrow(x,z)\in R$""" + CODE,
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", REL, 40,
  r"""Step 1: Reflexive fails: $x^2=x^3$ only for $x=1$ (e.g. $(2,2)\notin R$).
Step 2: Symmetric fails: $(8,4)\in R$ since $64=64$, but $(4,8)\notin R$ since $16\ne512$.
Step 3: Transitive fails: $(512,64),(64,16)\in R$ but $512^2\ne16^3$. All three are not correct.
Answer: (d)""", pattern=S3, theme="Reflexive, symmetric and transitive tests for x^2 = y^3")

Q(15, r"""Consider the following:

1. $A\cap B=A\cap C\Rightarrow B=C$

2. $A\cup B=A\cup C\Rightarrow B=C$

Which of the above is/are correct?""", STD4, "D", SET, 30,
  r"""Step 1: Take $A=\{1\}$, $B=\{1,2\}$, $C=\{1,3\}$: $A\cap B=A\cap C=\{1\}$ but $B\ne C$, so 1 is false.
Step 2: Take $A=\{1,2,3\}$, $B=\{1\}$, $C=\{2\}$: $A\cup B=A\cup C=A$ but $B\ne C$, so 2 is false.
Answer: (d)""", pattern=S2, theme="Cancellation laws fail for sets")

P("ii22_cz", "Complex number z = (1 + i sin θ)/(1 - i sin θ)", r"""Let $z=\dfrac{1+i\sin\theta}{1-i\sin\theta}$ where $i=\sqrt{-1}$.""")
Q(16, r"""What is the modulus of $z$?""", ["1", r"$\sqrt2$", r"$1+\sin^2\theta$", r"$\dfrac{1+\sin^2\theta}{1-\sin^2\theta}$"], "A",
  "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 20,
  r"""Step 1: The numerator and denominator are conjugates, so they have equal modulus.
Step 2: Hence $|z|=1$.
Answer: (a)""", passage="ii22_cz", pattern=LS, theme="Modulus of a ratio of conjugates")
Q(17, r"""What is angle $\theta$ such that $z$ is purely real?""", [r"$\dfrac{n\pi}{2}$", r"$\dfrac{(2n+1)\pi}{2}$", r"$n\pi$", r"$2n\pi$ only"], "C",
  "Algebra > Complex Numbers > Algebra of Complex Numbers", 35,
  r"""Step 1: $z=\dfrac{(1+i\sin\theta)^2}{1+\sin^2\theta}=\dfrac{1-\sin^2\theta+2i\sin\theta}{1+\sin^2\theta}$.
Step 2: $z$ is real when $\sin\theta=0$, i.e. $\theta=n\pi$ (where $n$ is an integer).
Answer: (c)""", passage="ii22_cz", pattern=LS, theme="Condition for a purely real complex number")
Q(18, r"""What is angle $\theta$ such that $z$ is purely imaginary?""", [r"$\dfrac{n\pi}{2}$", r"$\dfrac{(2n+1)\pi}{2}$", r"$n\pi$", r"$2n\pi$"], "B",
  "Algebra > Complex Numbers > Algebra of Complex Numbers", 35,
  r"""Step 1: From $z=\dfrac{1-\sin^2\theta+2i\sin\theta}{1+\sin^2\theta}$, $z$ is purely imaginary when $1-\sin^2\theta=0$, i.e. $\cos\theta=0$.
Step 2: So $\theta=(2n+1)\dfrac\pi2$ (where $n$ is an integer).
Answer: (b)""", passage="ii22_cz", pattern=LS, theme="Condition for a purely imaginary complex number")

P("ii22_ap", "Ratio of sums of two arithmetic progressions", r"""Let $P$ be the sum of first $n$ positive terms of an increasing arithmetic progression $A$. Let $Q$ be the sum of first $n$ positive terms of another increasing arithmetic progression $B$. Let $P:Q=(5n+4):(9n+6)$.""")
Q(19, r"""What is the ratio of the first term of $A$ to that of $B$?""", ["1/3", "2/5", "3/4", "3/5"], "D", APN, 50,
  r"""Step 1: Let $A$ have first term $a$, difference $d$ and $B$ have $b$, $D$. Then $\dfrac{2a+(n-1)d}{2b+(n-1)D}=\dfrac{5n+4}{9n+6}$ for all $n$; put $m=n-1$ to get $\dfrac{2a+md}{2b+mD}=\dfrac{5m+9}{9m+15}$.
Step 2: At $m=0$, $\dfrac ab=\dfrac9{15}=\dfrac35$.
Answer: (d)""", passage="ii22_ap", pattern=LS, theme="First terms from a ratio of sums")
Q(20, r"""What is the ratio of their 10th terms?""", ["11/29", "22/49", "33/59", "44/69"], "C", APN, 50,
  r"""Step 1: The ratio of the $k$-th terms equals the ratio of sums for $n=2k-1$, because $T_k=\dfrac{S_{2k-1}}{2k-1}$ for an AP.
Step 2: For $k=10$, $n=19$: $\dfrac{5\cdot19+4}{9\cdot19+6}=\dfrac{99}{177}=\dfrac{33}{59}$.
Answer: (c)""", passage="ii22_ap", pattern=LS, theme="Ratio of nth terms from a ratio of sums")
Q(21, r"""If $d$ is the common difference of $A$, and $D$ is the common difference of $B$, then which one of the following is always correct?""",
  [r"$D>d$", r"$D<d$", r"$7D>12d$", "None of the above"], "A", APN, 45,
  r"""Step 1: Matching the $m^2$ terms of $(2a+md)(9m+15)=(5m+9)(2b+mD)$ gives $9d=5D$, so $d=\tfrac59D$.
Step 2: Both APs are increasing, so $D>0$ and hence $D>d$ (option a); also $7D>12d$ because $12d=\tfrac{20}3D<7D$ (option c).
Answer: (a), but (c) is also true.""", passage="ii22_ap", pattern=LS, theme="Common differences from a ratio of sums")
W(21, "Two options are always correct: D > d (a) and 7D > 12d (c), since d = (5/9)D with D > 0. Proposed fix: change option (c) to '7D < 12d'.")

P("ii22_bn", "Binomial expansion of (p + qx)^9", r"""Consider the binomial expansion of $(p+qx)^9$:""")
Q(22, r"""What is the value of $q$ if the coefficients of $x^3$ and $x^6$ are equal?""", [r"$p$", r"$9p$", r"$\dfrac1p$", r"$p^2$"], "A", BIN, 35,
  r"""Step 1: The coefficients are $C(9,3)p^6q^3$ and $C(9,6)p^3q^6$, and $C(9,3)=C(9,6)$.
Step 2: Equating gives $p^3=q^3$, so $q=p$.
Answer: (a)""", passage="ii22_bn", pattern=LS, theme="Equal coefficients in a binomial expansion")
Q(23, r"""What is the ratio of the coefficients of middle terms in the expansion (when expanded in ascending powers of $x$)?""", [r"$pq$", r"$p/q$", r"$4p/5q$", r"$1/(pq)$"], "B", BIN, 35,
  r"""Step 1: $(p+qx)^9$ has 10 terms, so the middle terms are $T_5=C(9,4)p^5q^4x^4$ and $T_6=C(9,5)p^4q^5x^5$.
Step 2: With $C(9,4)=C(9,5)$ the ratio of the coefficients is $\dfrac{p^5q^4}{p^4q^5}=\dfrac pq$.
Answer: (b)""", passage="ii22_bn", pattern=LS, theme="Ratio of the two middle coefficients")
Q(24, r"""Under what condition the coefficients of $x^2$ and $x^4$ are equal?""", [r"$p:q=7:2$", r"$p^2:q^2=7:2$", r"$p:q=2:7$", r"$p^2:q^2=2:7$"], "B", BIN, 40,
  r"""Step 1: $C(9,2)p^7q^2=C(9,4)p^5q^4$ gives $36p^2=126q^2$.
Step 2: So $\dfrac{p^2}{q^2}=\dfrac{126}{36}=\dfrac72$, i.e. $p^2:q^2=7:2$.
Answer: (b)""", passage="ii22_bn", pattern=LS, theme="Condition for equal coefficients")

P("ii22_qs", "The word QUESTION", r"""Consider the word 'QUESTION':""")
Q(25, r"""How many 4-letter words each of two vowels and two consonants with or without meaning, can be formed?""", ["36", "144", "576", "864"], "D", PRM, 35,
  r"""Step 1: QUESTION has 4 vowels (U, E, I, O) and 4 consonants (Q, S, T, N).
Step 2: Choose 2 of each and arrange the 4 letters: $C(4,2)\cdot C(4,2)\cdot4!=6\cdot6\cdot24=864$.
Answer: (d)""", passage="ii22_qs", pattern=LS, theme="Words with a fixed vowel-consonant split")
Q(26, r"""How many 8-letter words with or without meaning, can be formed such that consonants and vowels occupy alternate positions?""", ["288", "576", "1152", "2304"], "C", PRM, 35,
  r"""Step 1: There are 2 patterns (starting with a consonant or with a vowel).
Step 2: In each pattern the 4 vowels and 4 consonants can be arranged in $4!\cdot4!=576$ ways, so the total is $2\times576=1152$.
Answer: (c)""", passage="ii22_qs", pattern=LS, theme="Alternate vowels and consonants")
Q(27, r"""How many 8-letter words with or without meaning, can be formed so that all consonants are together?""", ["5760", "2880", "1440", "720"], "B", PRM, 40,
  r"""Step 1: Treat the 4 consonants as one block; with the 4 vowels there are 5 units, arranged in $5!=120$ ways.
Step 2: The consonants can be ordered inside the block in $4!=24$ ways, so the total is $120\times24=2880$.
Answer: (b)""", passage="ii22_qs", pattern=LS, theme="Letters of a group kept together")

P("ii22_dt", "Cofactors of a 3x3 determinant", r"""Let $\Delta$ be the determinant of a matrix $A$, where $A=\begin{pmatrix}a_{11}&a_{12}&a_{13}\\a_{21}&a_{22}&a_{23}\\a_{31}&a_{32}&a_{33}\end{pmatrix}$ and $C_{11},C_{12},C_{13}$ be the cofactors of $a_{11},a_{12},a_{13}$ respectively.""")
Q(28, r"""What is the value of $a_{11}C_{11}+a_{12}C_{12}+a_{13}C_{13}$?""", ["0", "1", r"$\Delta$", r"$-\Delta$"], "C", MCF, 15,
  r"""Step 1: This is the expansion of $\Delta$ along the first row.
Step 2: Hence the value is $\Delta$.
Answer: (c)""", passage="ii22_dt", pattern=LS, theme="Expansion along a row")
Q(29, r"""What is the value of $a_{21}C_{11}+a_{22}C_{12}+a_{23}C_{13}$?""", ["0", "1", r"$\Delta$", r"$-\Delta$"], "A", MCF, 25,
  r"""Step 1: This pairs second-row entries with first-row cofactors; it equals the determinant of a matrix whose first and second rows are both $(a_{21},a_{22},a_{23})$.
Step 2: A determinant with two equal rows is zero.
Answer: (a)""", passage="ii22_dt", pattern=LS, theme="Row entries with another row's cofactors")
Q(30, r"""What is the value of $\begin{vmatrix}a_{21}&a_{31}&a_{11}\\a_{23}&a_{33}&a_{13}\\a_{22}&a_{32}&a_{12}\end{vmatrix}$?""", ["0", "1", r"$\Delta$", r"$-\Delta$"], "D", DET, 45,
  r"""Step 1: Transposing leaves the value unchanged, giving rows $(a_{21},a_{23},a_{22})$, $(a_{31},a_{33},a_{32})$, $(a_{11},a_{13},a_{12})$.
Step 2: Swapping the last two columns of each row gives a factor $-1$; the row order $(2,3,1)$ is a cyclic (even) permutation, so the value is $-\Delta$.
Answer: (d)""", passage="ii22_dt", pattern=LS, theme="Determinant after permuting rows and columns")

P("ii22_fx", "Function with f(x+y) = f(x)f(y) and f(1) = 2", r"""Let $f(x)$ be a function satisfying $f(x+y)=f(x)f(y)$ for all $x,y\in N$ such that $f(1)=2$:""")
Q(31, r"""If $\displaystyle\sum_{x=2}^{n}f(x)=2044$, then what is the value of $n$?""", ["8", "9", "10", "11"], "C", GPN, 40,
  r"""Step 1: $f(x)=2^x$, because $f(x+1)=f(x)f(1)=2f(x)$.
Step 2: $\sum_{x=2}^n2^x=2^{n+1}-4=2044$ gives $2^{n+1}=2048$, so $n=10$.
Answer: (c)""", passage="ii22_fx", pattern=LS, theme="Geometric sum from a functional equation")
Q(32, r"""What is $\displaystyle\sum_{x=1}^{5}f(2x-1)$ equal to?""", ["341", "682", "1023", "1364"], "B", GPN, 35,
  r"""Step 1: The sum is $2^1+2^3+2^5+2^7+2^9$, a GP with ratio 4.
Step 2: Its value is $\dfrac{2(4^5-1)}{3}=682$.
Answer: (b)""", passage="ii22_fx", pattern=LS, theme="Sum of odd-indexed powers of 2")
Q(33, r"""What is $\displaystyle\sum_{x=1}^{6}2^xf(x)$ equal to?""", ["1365", "2730", "4024", "5460"], "D", GPN, 35,
  r"""Step 1: $2^xf(x)=4^x$, so the sum is $4+16+64+256+1024+4096$.
Step 2: This is a GP with value $\dfrac{4(4^6-1)}{3}=5460$.
Answer: (d)""", passage="ii22_fx", pattern=LS, theme="Sum of powers of 4")

P("ii22_md", "University medals in three sports", r"""A university awarded medals in basket ball, football and volleyball. Only $x$ students $(x<6)$ got medal in all the three sports and the medals went to a total of $15x$ students. It awarded $5x$ medals in basketball, $(4x+15)$ medals in football and $(x+25)$ medals in volleyball.""")
Q(34, r"""How many received medals in exactly two of the three sports?""", [r"$30-4x$", r"$35-7x$", r"$40-7x$", r"$45-5x$"], "C", SET, 50,
  r"""Step 1: Let $a$ and $b$ be the numbers with exactly two and exactly one medal. Students: $x+a+b=15x$. Medals: $3x+2a+b=5x+(4x+15)+(x+25)=10x+40$.
Step 2: Subtracting gives $2x+a=40-5x$, so $a=40-7x$.
Answer: (c)""", passage="ii22_md", pattern=LS, theme="Students with exactly two medals")
Q(35, r"""How many received medals in at least two of three sports?""", [r"$30-6x$", r"$35-6x$", r"$40-5x$", r"$40-6x$"], "D", SET, 50,
  r"""Step 1: At least two means exactly two plus all three: $(40-7x)+x$.
Step 2: This is $40-6x$.
Answer: (d)""", passage="ii22_md", pattern=LS, theme="Students with at least two medals")
Q(36, r"""How many received medals in exactly one of three sports?""", [r"$21x-40$", r"$21x-35$", r"$20x-35$", r"$20x-25$"], "A", SET, 50,
  r"""Step 1: $b=15x-x-a=14x-(40-7x)$.
Step 2: So $b=21x-40$.
Answer: (a)""", passage="ii22_md", pattern=LS, theme="Students with exactly one medal")
