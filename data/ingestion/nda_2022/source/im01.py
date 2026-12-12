from qfmt import Q, P, F, W

# NDA I 2022 Mathematics (publisher solved-paper reprint, English), Q1-60
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"
CODE = "\n\nSelect the correct answer using the code given below:"
DET = "Matrices and Determinants > Determinants > Evaluation and Properties"
MTO = "Matrices and Determinants > Matrices > Types and Operations"
MAI = "Matrices and Determinants > Matrices > Adjoint and Inverse"
MEP = "Matrices and Determinants > Matrices > Matrix Equations and Powers"

Q(1, r"""If $\Delta_1=\begin{vmatrix}1&p&q\\1&q&r\\1&r&p\end{vmatrix}$ and $\Delta_2=\begin{vmatrix}1&1&1\\q&r&p\\r&p&q\end{vmatrix}$, where $p\ne q\ne r$, then $\Delta_1+\Delta_2$ is""",
  ["0", "always positive", "always negative", "positive if $p,q,r$ are positive else negative"], "C", DET, 40,
  r"""Step 1: Expanding, $\Delta_1=\Delta_2=pq+qr+rp-p^2-q^2-r^2$.
Step 2: So $\Delta_1+\Delta_2=-\left[(p-q)^2+(q-r)^2+(r-p)^2\right]$.
Step 3: The $p,q,r$ are not all equal, so the bracket is positive and the sum is always negative.
Answer: (c)""", theme="Sum of two related 3x3 determinants")

Q(2, r"""If $(a-b)(b-c)(c-a)=2$ and $abc=6$, then what is the value of $\begin{vmatrix}a&b&c\\a^2&b^2&c^2\\a^3&b^3&c^3\end{vmatrix}$?""",
  ["3", "12", "14", "15"], "B", DET, 40,
  r"""Step 1: Take $a,b,c$ out of the columns: the determinant equals $abc\begin{vmatrix}1&1&1\\a&b&c\\a^2&b^2&c^2\end{vmatrix}$.
Step 2: The Vandermonde determinant is $(b-a)(c-a)(c-b)=(a-b)(b-c)(c-a)=2$.
Step 3: Value $=6\times2=12$.
Answer: (b)""", theme="Vandermonde determinant with a column factor")

Q(3, r"""Under which of the following conditions does the determinant $\begin{vmatrix}a&b&c\\b&c&a\\c&a&b\end{vmatrix}$ vanish?

1. $a+b+c=0$

2. $a^3+b^3+c^3=3abc$

3. $a^2+b^2+c^2-ab-bc-ca=0$""" + CODE,
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", DET, 30,
  r"""Step 1: The determinant equals $-(a^3+b^3+c^3-3abc)=-(a+b+c)(a^2+b^2+c^2-ab-bc-ca)$.
Step 2: It vanishes when $a+b+c=0$ (1), when $a^3+b^3+c^3=3abc$ (2) or when the second factor is zero (3).
Answer: (d)""", pattern=S3, theme="Circulant determinant vanishing condition")

Q(4, r"""Consider the following in respect of the matrices $A=\begin{bmatrix}m&n\end{bmatrix}$, $B=\begin{bmatrix}-n&-m\end{bmatrix}$ and $C=\begin{bmatrix}m\\-m\end{bmatrix}$:

1. $CA=CB$

2. $AC=BC$

3. $C(A+B)=CA+CB$

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "2 and 3", "1 and 2"], "C", MTO, 40,
  r"""Step 1: $CA=\begin{bmatrix}m^2&mn\\-m^2&-mn\end{bmatrix}$ but $CB=\begin{bmatrix}-mn&-m^2\\mn&m^2\end{bmatrix}$, so 1 is false.
Step 2: $AC=m^2-mn=BC=-mn+m^2$, so 2 is true.
Step 3: Matrix multiplication distributes over addition, so 3 is true.
Answer: (c)""", pattern=S3, theme="Products of row and column matrices")

Q(5, r"""If $A=\begin{bmatrix}2\sin\theta&\cos\theta&0\\-2\cos\theta&\sin\theta&0\\-1&1&1\end{bmatrix}$, then what is $A(\operatorname{adj}A)$ equal to?

where $I$ is the identity matrix.""",
  ["Null matrix", "$-I$", "$I$", "$2I$"], "D", MAI, 30,
  r"""Step 1: $|A|=1\cdot(2\sin^2\theta+2\cos^2\theta)=2$ (expanding along the third column).
Step 2: $A(\operatorname{adj}A)=|A|I=2I$.
Answer: (d)""", theme="A times adj A equals determinant times I")

Q(6, r"""For what value of $k$ is the matrix $\begin{bmatrix}2\cos2\theta&2\cos2\theta&6\\1-2\sin^2\theta&2\cos^2\theta-1&3\\k&2k&1\end{bmatrix}$ singular?""",
  ["0 only", "1 only", "2 only", "Any real value"], "D", DET, 35,
  r"""Step 1: $1-2\sin^2\theta=\cos2\theta$ and $2\cos^2\theta-1=\cos2\theta$.
Step 2: Row 1 is exactly twice row 2, so the determinant is zero whatever $k$ is.
Answer: (d)""", theme="Proportional rows make a matrix singular")

Q(7, r"""Let $A$ be a non-singular matrix and $B=\operatorname{adj}A$. Which of the following statements is/are correct?

1. $AB=BA$

2. $AB$ is a scalar matrix

3. $AB$ can be a null matrix""" + CODE,
  ["1 only", "1 and 2 only", "2 only", "1, 2 and 3"], "B", MAI, 30,
  r"""Step 1: $A(\operatorname{adj}A)=(\operatorname{adj}A)A=|A|I$, so 1 and 2 are true.
Step 2: $|A|\ne0$, so $|A|I$ is never a null matrix and 3 is false.
Answer: (b)""", pattern=S3, theme="A and its adjoint commute")

Q(8, r"""Consider the following statements in respect of square matrices $A$ and $B$ of same order:

1. If $AB$ is a null matrix, then at least one of $A$ and $B$ is a null matrix.

2. If $AB$ is an identity matrix, then $BA=AB$.

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", MTO, 30,
  r"""Step 1: Two non-zero matrices can multiply to the zero matrix, so 1 is false.
Step 2: For square matrices $AB=I$ means $B=A^{-1}$, hence $BA=I=AB$ and 2 is true.
Answer: (b)""", pattern=S2, theme="Zero product and inverse of square matrices")
F(8, "The printed option (d) reads 'Neither 1'; read as 'Neither 1 nor 2' (reprint typo).")

Q(9, r"""If $A$ is the identity matrix of order 3 and $B$ is its transpose, then what is the value of the determinant of the matrix $C=A+B$?""",
  ["1", "2", "4", "8"], "D", DET, 15,
  r"""Step 1: $B=I^T=I$, so $C=2I$ of order 3.
Step 2: $|2I|=2^3=8$.
Answer: (d)""", theme="Determinant of 2I")

Q(10, r"""Let $A$ and $B$ be non-singular matrices of the same order such that $AB=A$ and $BA=B$. Which of the following statements is/are correct?

1. $A^2=A$

2. $AB^2=A^2B$""" + CODE,
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", MEP, 40,
  r"""Step 1: $AB=A$ with $A$ invertible gives $B=I$; then $BA=B$ gives $A=I$.
Step 2: So $A=B=I$, and both $A^2=A$ and $AB^2=A^2B$ hold.
Answer: (c)""", pattern=S2, theme="Cancelling a non-singular matrix")

Q(11, r"""How many terms are there in the expansion of $\left(1+\dfrac2x\right)^9\left(1-\dfrac2x\right)^9$?""",
  ["9", "10", "19", "20"], "B", "Algebra > Binomial Theorem > Expansion and General Term", 25,
  r"""Step 1: The product is $\left(1-\dfrac4{x^2}\right)^9$.
Step 2: A binomial power 9 has $9+1=10$ terms.
Answer: (b)""", theme="Combining two binomial expansions")

Q(12, r"""Consider the following statements in respect of the expansion of $(x+y)^{10}$:

1. Among all the coefficients of the terms, the coefficient of the 6th term has the highest value

2. the coefficient of the 3rd term is equal to coefficient of 9th term

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", "Algebra > Binomial Theorem > Coefficients and Middle Terms", 30,
  r"""Step 1: For $n=10$ the middle term is the 6th, with coefficient $\binom{10}{5}=252$, the largest. So 1 is true.
Step 2: The 3rd term has $\binom{10}{2}=45$ and the 9th has $\binom{10}{8}=45$, so 2 is true.
Answer: (c)""", pattern=S2, theme="Largest binomial coefficient and symmetry")

Q(13, r"""If $C(3n,2n)=C(3n,2n-7)$, then what is the value of $C(n,n-5)$?""",
  ["42", "35", "28", "21"], "D", "Algebra > Permutations and Combinations > Combinations", 40,
  r"""Step 1: $C(N,r)=C(N,s)$ with $r\ne s$ needs $r+s=N$: $2n+2n-7=3n$, so $n=7$.
Step 2: $C(7,2)=21$.
Answer: (d)""", theme="Equal combinations rule r + s = N")

Q(14, r"""What is the value of $C(51,21)-C(51,22)+C(51,23)-C(51,24)+C(51,25)-C(51,26)+C(51,27)-C(51,28)+C(51,29)-C(51,30)$?""",
  ["$C(51,25)$", "$C(51,27)$", "$C(51,51)-C(51,0)$", "$C(51,25)-C(51,27)$"], "C", "Algebra > Permutations and Combinations > Combinations", 45,
  r"""Step 1: Use $C(51,r)=C(51,51-r)$. Then $C(51,21)=C(51,30)$, $C(51,22)=C(51,29)$, $C(51,23)=C(51,28)$, $C(51,24)=C(51,27)$ and $C(51,25)=C(51,26)$.
Step 2: Each pair cancels, so the total is 0.
Step 3: $C(51,51)-C(51,0)=1-1=0$.
Answer: (c)""", theme="Alternating sum cancelling by symmetry")

Q(15, r"""How many odd numbers between 300 and 400 are there in which none of the digits is repeated?""",
  ["32", "36", "40", "45"], "A", "Algebra > Permutations and Combinations > Counting Principles", 40,
  r"""Step 1: The hundreds digit is 3, and the units digit is odd and not 3: 1, 5, 7 or 9 (4 ways).
Step 2: The tens digit can be any of the 10 digits except 3 and the units digit: 8 ways.
Step 3: $4\times8=32$.
Answer: (a)""", theme="Odd numbers with no repeated digit")

Q(16, r"""How many permutations are there of the letters of the word 'TIGER' in which the vowels should not occupy the even positions?""",
  ["72", "36", "18", "12"], "B", "Algebra > Permutations and Combinations > Permutations", 40,
  r"""Step 1: The vowels I and E must take two of the odd positions 1, 3, 5: $3\times2=6$ ways.
Step 2: The consonants T, G, R fill the remaining 3 positions: $3!=6$ ways.
Step 3: $6\times6=36$.
Answer: (b)""", theme="Vowels restricted to odd places")

Q(17, r"""Let $\alpha$ and $\beta$ be the roots of the equation $x^2+px+q=0$. If $\alpha^3$ and $\beta^3$ are the roots of the equation $x^2+mx+n=0$, then what is the value of $m+n$?""",
  [r"$p^3+q^3+pq$", r"$p^3+q^3-pq$", r"$p^3+q^3+3pq$", r"$p^3+q^3-3pq$"], "D", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 40,
  r"""Step 1: $\alpha+\beta=-p$ and $\alpha\beta=q$, so $\alpha^3+\beta^3=-p^3+3pq$.
Step 2: $m=-(\alpha^3+\beta^3)=p^3-3pq$ and $n=\alpha^3\beta^3=q^3$.
Step 3: $m+n=p^3+q^3-3pq$.
Answer: (d)""", theme="Equation with cubed roots")
F(17, "The printed stem uses 'a^3 and b^3' for the roots of the second equation; read as alpha^3 and beta^3.")

Q(18, r"""Let $\alpha$ and $\beta$ be the roots of the equation $x^2-ax-bx+ab-c=0$. What is the quadratic equation whose roots are $a$ and $b$?""",
  [r"$x^2-\alpha x-\beta x+\alpha\beta+c=0$", r"$x^2-\alpha x-\beta x+\alpha\beta-c=0$", r"$x^2+\alpha x+\beta x+\alpha\beta+c=0$", r"$x^2+\alpha x+\beta x+\alpha\beta-c=0$"], "A",
  "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 45,
  r"""Step 1: The given equation is $(x-a)(x-b)=c$, so $\alpha+\beta=a+b$ and $\alpha\beta=ab-c$.
Step 2: The required equation is $x^2-(a+b)x+ab=0$, i.e. $x^2-(\alpha+\beta)x+(\alpha\beta+c)=0$.
Answer: (a)""", theme="Writing the equation for the shifted roots")

Q(19, r"""If the roots of the equation $x^2-ax-bx-cx+bc+ca=0$ are equal, then which one of the following is correct?""",
  [r"$a+b+c=0$", r"$a-b+c=0$", r"$a+b-c=0$", r"$-a+b+c=0$"], "C", "Algebra > Quadratic Equations and Inequalities > Nature of Roots", 45,
  r"""Step 1: Write it as $x^2-(a+b+c)x+c(a+b)=0$.
Step 2: Equal roots need $(a+b+c)^2-4c(a+b)=0$, which is $\left[(a+b)-c\right]^2=0$.
Step 3: Hence $a+b-c=0$.
Answer: (c)""", theme="Zero discriminant as a perfect square")

Q(20, r"""Let $\alpha$ and $\beta$ ($\alpha>\beta$) be the roots of the equation $x^2-8x+q=0$. If $\alpha^2-\beta^2=16$, then what is the value of $q$?""",
  ["-15", "-10", "10", "15"], "D", "Algebra > Quadratic Equations and Inequalities > Roots and Coefficients", 30,
  r"""Step 1: $\alpha+\beta=8$ and $\alpha^2-\beta^2=16$ give $\alpha-\beta=2$.
Step 2: So $\alpha=5$, $\beta=3$ and $q=\alpha\beta=15$.
Answer: (d)""", theme="Difference of squares of roots")

Q(21, r"""What is the maximum value of $n$ such that $5^n$ divides $(30!+35!)$, where $n$ is a natural number?""",
  ["4", "6", "7", "8"], "C", "Algebra > Number Systems > Divisibility and Remainders", 55,
  r"""Step 1: $30!+35!=30!\,(1+35\cdot34\cdot33\cdot32\cdot31)$.
Step 2: The factor $35\cdot34\cdot33\cdot32\cdot31$ is a multiple of 5, so $1+$ it leaves remainder 1 on division by 5 and adds no factor of 5.
Step 3: The power of 5 in $30!$ is $\lfloor30/5\rfloor+\lfloor30/25\rfloor=6+1=7$.
Answer: (c)""", theme="Highest power of 5 in a sum of factorials")

Q(22, r"""What is the value of $2(2\times1)+3(3\times2\times1)+4(4\times3\times2\times1)+5(5\times4\times3\times2\times1)+\dots+9(9\times8\times7\times6\times5\times4\times3\times2\times1)+2$?""",
  ["$11!$", "$10!$", "$10+10!$", "$11+10!$"], "B", "Algebra > Sequences and Series > Special Series and Means", 45,
  r"""Step 1: The general term is $k\cdot k!=(k+1)!-k!$.
Step 2: The sum from $k=2$ to $9$ telescopes to $10!-2!$.
Step 3: Adding the final 2 gives $10!$.
Answer: (b)""", theme="Telescoping k times k factorial")

Q(23, r"""If $A=\{\{1,2,3\}\}$, then how many elements are there in the power set of $A$?""",
  ["1", "2", "4", "8"], "B", "Algebra > Sets, Relations and Functions > Sets and Venn Diagrams", 20,
  r"""Step 1: $A$ has one element, namely the set $\{1,2,3\}$.
Step 2: The power set has $2^1=2$ elements.
Answer: (b)""", theme="Power set of a set containing a set")

Q(24, r"""If $a,b,c$ are in GP where $a>0$, $b>0$, $c>0$, then which of the following are correct?

1. $a^2,b^2,c^2$ are in GP

2. $\dfrac1a,\dfrac1b,\dfrac1c$ are in GP

3. $\sqrt a,\sqrt b,\sqrt c$ are in GP""" + CODE,
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", "Algebra > Sequences and Series > Geometric Progression", 25,
  r"""Step 1: $b^2=ac$ with all terms positive.
Step 2: Squaring, taking reciprocals and taking square roots each preserve the relation: $(b^2)^2=a^2c^2$, $\left(\tfrac1b\right)^2=\tfrac1a\cdot\tfrac1c$, $(\sqrt b)^2=\sqrt a\sqrt c$.
Answer: (d)""", pattern=S3, theme="Transformations that keep a GP")

Q(25, r"""If $\dfrac{a+b}2,\,b,\,\dfrac{b+c}2$ are in HP, then which one of the following is correct?""",
  ["$a,b,c$ are in AP", "$a,b,c$ are in GP", "$a+b,\\,b+c,\\,c+a$ are in GP", "$a+b,\\,b+c,\\,c+a$ are in AP"], "B", "Algebra > Sequences and Series > Special Series and Means", 50,
  r"""Step 1: For HP, $b=\dfrac{2XZ}{X+Z}$ with $X=\tfrac{a+b}2$, $Z=\tfrac{b+c}2$, so $b(a+2b+c)=(a+b)(b+c)$.
Step 2: Expanding, $ab+2b^2+bc=ab+ac+b^2+bc$, which gives $b^2=ac$.
Step 3: So $a,b,c$ are in GP.
Answer: (b)""", theme="HP condition reduces to a GP")

Q(26, r"""What is the value of $\cot^2 15^\circ+\tan^2 15^\circ$?""",
  ["12", "14", r"$8\sqrt3$", "4"], "B", "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 30,
  r"""Step 1: $\tan15^\circ=2-\sqrt3$ and $\cot15^\circ=2+\sqrt3$.
Step 2: Their squares are $7-4\sqrt3$ and $7+4\sqrt3$, which add to 14.
Answer: (b)""", theme="Squares of tan 15 and cot 15")

Q(27, r"""In a triangle $ABC$, $\sin A-\cos B-\cos C=0$. What is angle $B$ equal to?""",
  [r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$", r"$\dfrac\pi2$"], "D", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 55,
  r"""Step 1: $\cos B+\cos C=2\sin\tfrac A2\cos\tfrac{B-C}2$ and $\sin A=2\sin\tfrac A2\cos\tfrac A2$, so $\cos\tfrac A2=\cos\tfrac{B-C}2$.
Step 2: Hence $A=B-C$ or $A=C-B$, i.e. $B=\tfrac\pi2$ or $C=\tfrac\pi2$.
Step 3: The intended answer is $B=\tfrac\pi2$ (option d).
Answer: (d)""", theme="Right angle from a sine-cosine relation")
W(27, "Ambiguous: the condition also holds when C = pi/2, with B any value (e.g. B = pi/6, A = pi/3), so more than one option can be true. The reprint key is (d).")

Q(28, r"""If $\alpha+\beta=\dfrac\pi4$ and $2\tan\alpha=1$, then what is $\tan2\beta$ equal to?""",
  [r"$\dfrac13$", r"$\dfrac23$", r"$\dfrac34$", r"$\dfrac35$"], "C", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 40,
  r"""Step 1: $\tan\alpha=\tfrac12$, so $\tan\beta=\tan\left(\tfrac\pi4-\alpha\right)=\dfrac{1-\frac12}{1+\frac12}=\tfrac13$.
Step 2: $\tan2\beta=\dfrac{2\cdot\frac13}{1-\frac19}=\dfrac34$.
Answer: (c)""", theme="Tan of a double angle from a sum condition")

Q(29, r"""If $\tan(45^\circ+\theta)=1+\sin2\theta$, where $-\dfrac\pi4<\theta<\dfrac\pi4$, then what is the value of $\cos2\theta$?""",
  ["0", r"$\dfrac12$", "1", "2"], "C", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 45,
  r"""Step 1: $\tan(45^\circ+\theta)=\dfrac{\cos\theta+\sin\theta}{\cos\theta-\sin\theta}=\dfrac{1+\sin2\theta}{\cos2\theta}$.
Step 2: Equating to $1+\sin2\theta$ (which is positive in the interval) gives $\cos2\theta=1$.
Answer: (c)""", theme="Tangent of 45 degrees plus theta")

Q(30, r"""Let $\sin2\theta=\cos3\theta$, where $\theta$ is acute angle. What is the value of $1+4\sin\theta$?

(given that $\sin18^\circ=\dfrac{\sqrt5-1}4$)""",
  [r"$\sqrt3$", "2", r"$\sqrt5$", "3"], "C", "Trigonometry > Trigonometric Equations > General Solutions", 45,
  r"""Step 1: $\sin2\theta=\sin(90^\circ-3\theta)$ with acute $\theta$ gives $2\theta=90^\circ-3\theta$, so $\theta=18^\circ$.
Step 2: $1+4\sin18^\circ=1+(\sqrt5-1)=\sqrt5$.
Answer: (c)""", theme="Solving sin 2x = cos 3x for an acute angle")

Q(31, r"""If $\tan\theta=-\dfrac5{12}$, then what can be the value of $\sin\theta$?""",
  [r"$\dfrac5{13}$ but cannot be $-\dfrac5{13}$", r"$-\dfrac5{13}$ but cannot be $\dfrac5{13}$", r"$\dfrac5{13}$ or $-\dfrac5{13}$", "None of the above"], "C",
  "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 30,
  r"""Step 1: The hypotenuse is $\sqrt{5^2+12^2}=13$, so $|\sin\theta|=\tfrac5{13}$.
Step 2: A negative tangent places $\theta$ in the second quadrant ($\sin>0$) or the fourth ($\sin<0$), so both signs are possible.
Answer: (c)""", theme="Sign of sine from a negative tangent")
