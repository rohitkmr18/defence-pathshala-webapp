from qfmt import Q, P, F, W

# NDA I 2022 Mathematics (publisher solved-paper reprint, English), Q32-55
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
SC = "Statement Count"
CODE = "\n\nSelect the correct answer using the code given below:"
TRI = "Trigonometry > Trigonometric Ratios and Identities > "
HD = "Trigonometry > Heights and Distances > Angles of Elevation and Depression"
INV = "Trigonometry > Inverse Trigonometric Functions > "
SETS = "Algebra > Sets, Relations and Functions > Sets and Venn Diagrams"
REL = "Algebra > Sets, Relations and Functions > Relations"
AP = "Algebra > Sequences and Series > Arithmetic Progression"
NS = "Algebra > Number Systems > "

Q(32, r"""What is the value of $\cos^4\dfrac{7\pi}8+\cos^4\dfrac{5\pi}8$?""",
  [r"$\dfrac32$", r"$\dfrac34$", r"$\dfrac38$", r"$\dfrac3{16}$"], "B", TRI + "Identities and Simplification", 45,
  r"""Step 1: $\cos\tfrac{7\pi}8=-\cos\tfrac\pi8$ and $\cos\tfrac{5\pi}8=-\sin\tfrac\pi8$.
Step 2: The sum is $\cos^4\tfrac\pi8+\sin^4\tfrac\pi8=1-2\sin^2\tfrac\pi8\cos^2\tfrac\pi8=1-\tfrac12\sin^2\tfrac\pi4$.
Step 3: $=1-\tfrac12\cdot\tfrac12=\tfrac34$.
Answer: (b)""", theme="Fourth powers of cosines at multiples of pi/8")

Q(33, r"""What is $\sin^2\left(\dfrac\pi4+\theta\right)-\sin^2\left(\dfrac\pi4-\theta\right)$ equal to?""",
  [r"$\sin2\theta$", r"$\cos2\theta$", r"$2\sin\theta$", r"$2\cos\theta$"], "A", TRI + "Compound and Multiple Angles", 35,
  r"""Step 1: Use $\sin^2P-\sin^2Q=\sin(P+Q)\sin(P-Q)$.
Step 2: Here $P+Q=\tfrac\pi2$ and $P-Q=2\theta$, so the value is $\sin\tfrac\pi2\sin2\theta=\sin2\theta$.
Answer: (a)""", theme="Difference of squares of sines")

Q(34, r"""A vertical tower stands on a horizontal plane and is surmounted by a vertical flagstaff of height $h$. At a point on the plane the angles of elevation of the bottom and top of the flagstaff are $\theta$ and $2\theta$ respectively. What is the height of the tower?""",
  [r"$h\cos\theta$", r"$h\sin\theta$", r"$h\cos2\theta$", r"$h\sin2\theta$"], "C", HD, 55,
  r"""Step 1: Let $P$ be the point, $T$ the top of the tower and $F$ the top of the flagstaff. Then $\angle TPF=\theta$ and $\angle PTF=90^\circ+\theta$, so $\angle PFT=90^\circ-2\theta$.
Step 2: By the sine rule in triangle $PTF$, $\dfrac{PT}{\sin(90^\circ-2\theta)}=\dfrac h{\sin\theta}$, so $PT=\dfrac{h\cos2\theta}{\sin\theta}$.
Step 3: Tower height $=PT\sin\theta=h\cos2\theta$.
Answer: (c)""", theme="Tower with flagstaff, elevations theta and 2 theta")

Q(35, r"""The shadow of a tower becomes $x$ metre longer, when the angle of elevation of sun changes from $60^\circ$ to $\theta$. If the height of the tower is $\sqrt3x$ metre, then which one of the following is correct?""",
  [r"$0<\theta<30^\circ$", r"$30^\circ<\theta<45^\circ$", r"$45^\circ<\theta<60^\circ$", r"$60^\circ<\theta<90^\circ$"], "B", HD, 50,
  r"""Step 1: At $60^\circ$ the shadow is $\dfrac{\sqrt3x}{\sqrt3}=x$.
Step 2: The new shadow is $2x$, so $\tan\theta=\dfrac{\sqrt3x}{2x}=\dfrac{\sqrt3}2\approx0.866$.
Step 3: $\tan30^\circ\approx0.577<0.866<\tan45^\circ=1$, so $30^\circ<\theta<45^\circ$.
Answer: (b)""", theme="Shadow length when the sun's elevation changes")

Q(36, r"""If $\tan^{-1}\left(\dfrac12\right)+\tan^{-1}\left(\dfrac x3\right)=\dfrac\pi4$, where $0<x<6$, then what is $x$ equal to?""",
  ["1", "2", "3", "5"], "A", INV + "Identities and Simplification", 40,
  r"""Step 1: $\tan^{-1}\tfrac x3=\tfrac\pi4-\tan^{-1}\tfrac12=\tan^{-1}\dfrac{1-\frac12}{1+\frac12}=\tan^{-1}\tfrac13$.
Step 2: So $\tfrac x3=\tfrac13$ and $x=1$.
Answer: (a)""", theme="Sum of two inverse tangents")

Q(37, r"""If $3\sin^{-1}x+\cos^{-1}x=\pi$, then what is $x$ equal to?""",
  ["0", r"$\dfrac12$", r"$\dfrac1{\sqrt2}$", r"$\dfrac1{\sqrt3}$"], "C", INV + "Identities and Simplification", 30,
  r"""Step 1: Write $3\sin^{-1}x+\cos^{-1}x=2\sin^{-1}x+\left(\sin^{-1}x+\cos^{-1}x\right)=2\sin^{-1}x+\tfrac\pi2$.
Step 2: This equals $\pi$, so $\sin^{-1}x=\tfrac\pi4$ and $x=\tfrac1{\sqrt2}$.
Answer: (c)""", theme="Using sin inverse plus cos inverse equals pi/2")

Q(38, r"""If $\tan\alpha+\tan\beta=1-\tan\alpha\cdot\tan\beta$, where $\tan\alpha\cdot\tan\beta\ne1$, then which of the following is one of the values of $(\alpha+\beta)$?""",
  [r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$", r"$\dfrac\pi2$"], "B", TRI + "Compound and Multiple Angles", 25,
  r"""Step 1: Rearranging, $\dfrac{\tan\alpha+\tan\beta}{1-\tan\alpha\tan\beta}=1$, i.e. $\tan(\alpha+\beta)=1$.
Step 2: Among the options, $\alpha+\beta=\tfrac\pi4$.
Answer: (b)""", theme="Recognising the tangent addition formula")

Q(39, r"""If $(1+\tan\theta)(1+\tan9\theta)=2$, then what is the value of $\tan(10\theta)$?""",
  ["0", "1", "2", "Infinite"], "B", TRI + "Compound and Multiple Angles", 40,
  r"""Step 1: Expanding gives $\tan\theta+\tan9\theta+\tan\theta\tan9\theta=1$, so $\tan\theta+\tan9\theta=1-\tan\theta\tan9\theta$.
Step 2: Therefore $\tan10\theta=\dfrac{\tan\theta+\tan9\theta}{1-\tan\theta\tan9\theta}=1$.
Answer: (b)""", theme="Product condition giving tan of a sum")

Q(40, r"""What is the value of $\sin0^\circ+\sin10^\circ+\sin20^\circ+\dots+\sin360^\circ$?""",
  ["-1", "0", "1", "2"], "B", TRI + "Standard Angles and Allied Angles", 30,
  r"""Step 1: $\sin(360^\circ-\alpha)=-\sin\alpha$, so $\sin10^\circ$ cancels with $\sin350^\circ$, and so on.
Step 2: $\sin180^\circ=\sin0^\circ=\sin360^\circ=0$, so the whole sum is 0.
Answer: (b)""", theme="Sum of sines round a full circle")

Q(41, r"""Consider all the subsets of the set $A=\{1,2,3,4\}$. How many of them are supersets of the set $\{4\}$?""",
  ["6", "7", "8", "9"], "C", SETS, 25,
  r"""Step 1: A superset of $\{4\}$ must contain 4.
Step 2: Each of the other three elements is in or out, giving $2^3=8$ subsets.
Answer: (c)""", theme="Counting supersets of a singleton")

Q(42, r"""Consider the following statements in respect of two non-empty sets $A$ and $B$:

1. $x\notin(A\cup B)\Rightarrow x\notin A$ or $x\notin B$

2. $x\notin(A\cap B)\Rightarrow x\notin A$ and $x\notin B$

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "D", SETS, 40,
  r"""Step 1: $x\notin A\cup B$ means $x\notin A$ and $x\notin B$, not 'or', so statement 1 is not the correct rule as written.
Step 2: $x\notin A\cap B$ means $x\notin A$ or $x\notin B$, not 'and', so statement 2 is wrong.
Step 3: The printed key is (d).
Answer: (d)""", pattern=S2, theme="De Morgan laws for complements")
W(42, "Source defect: read as a one-way implication, statement 1 is logically true ('and' implies 'or'), so strict logic gives (a); the reprint key and the intended De Morgan reading give (d).")

Q(43, r"""Consider the following statements in respect of two non-empty sets $A$ and $B$.

1. $A\cup B=A\cap B$ iff $A=B$

2. $A\Delta B=\varphi$ iff $A=B$

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C", SETS, 35,
  r"""Step 1: $A\cap B\subseteq A\subseteq A\cup B$, so equality of the union and the intersection forces $A=B$; the converse is immediate. Statement 1 is true.
Step 2: $A\Delta B=(A-B)\cup(B-A)=\varphi$ exactly when each difference is empty, i.e. $A=B$. Statement 2 is true.
Answer: (c)""", pattern=S2, theme="Union equals intersection and symmetric difference")

Q(44, r"""Consider the following statements in respect of the relation $R$ in the set $\mathbb N$ of natural numbers defined by $xRy$ if $x^2-5xy+4y^2=0$:

1. $R$ is reflexive

2. $R$ is symmetric

3. $R$ is transitive

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "2 and 3", "1, 2 and 3"], "A", REL, 45,
  r"""Step 1: $x^2-5xy+4y^2=(x-y)(x-4y)$, so $xRy$ means $x=y$ or $x=4y$.
Step 2: Reflexive: $x=x$ always, so true.
Step 3: Symmetric fails: $4R1$ but $1R4$ is false. Transitive fails: $16R4$ and $4R1$ but $16R1$ is false.
Answer: (a)""", pattern=S3, theme="Relation defined by a quadratic in x and y")
F(44, "The printed options were read from the reprint as (a) 1 only, (b) 2 only, (c) 2 and 3, (d) 1, 2 and 3; key (a) agrees with the printed key.")

Q(45, r"""Consider the following statements in respect of any relation $R$ on a set $A$:

1. If $R$ is reflexive, then $R^{-1}$ is also reflexive

2. If $R$ is symmetric, then $R^{-1}$ is also symmetric

3. If $R$ is transitive, then $R^{-1}$ is also transitive

Which of the above statements are correct?""",
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", REL, 30,
  r"""Step 1: $R^{-1}$ reverses each pair. Every $(a,a)$ stays, so reflexivity is kept.
Step 2: If $(a,b)\in R^{-1}$ then $(b,a)\in R$, and symmetry of $R$ gives $(a,b)\in R$ and hence $(b,a)\in R^{-1}$.
Step 3: If $(a,b),(b,c)\in R^{-1}$ then $(c,b),(b,a)\in R$, so $(c,a)\in R$ and $(a,c)\in R^{-1}$. All three hold.
Answer: (d)""", pattern=S3, theme="Properties preserved by the inverse relation")

Q(46, r"""What is the principal argument of $\dfrac1{1+i}$, where $i=\sqrt{-1}$?""",
  [r"$-\dfrac{3\pi}4$", r"$-\dfrac\pi4$", r"$\dfrac\pi4$", r"$\dfrac{3\pi}4$"], "B", "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 25,
  r"""Step 1: $\dfrac1{1+i}=\dfrac{1-i}2$, which lies in the fourth quadrant.
Step 2: Its argument is $\tan^{-1}(-1)=-\tfrac\pi4$.
Answer: (b)""", theme="Principal argument of a reciprocal")

Q(47, r"""What is the modulus of $\left(\dfrac{\sqrt{-3}}2-\dfrac12\right)^{200}$?""",
  [r"$\dfrac14$", r"$\dfrac12$", "1", r"$2^{200}$"], "C", "Algebra > Complex Numbers > Modulus, Argument and Polar Form", 25,
  r"""Step 1: $\sqrt{-3}=i\sqrt3$, so the base is $-\tfrac12+\tfrac{\sqrt3}2i$, a complex number of modulus $\sqrt{\tfrac14+\tfrac34}=1$.
Step 2: $|z^{200}|=|z|^{200}=1$.
Answer: (c)""", theme="Modulus of a high power")

Q(48, r"""Consider the following statements:

1. $\dfrac{n!}{3!}$ is divisible by 6, where $n>3$

2. $\dfrac{n!}{3!}+3$ is divisible by 7, where $n>3$

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "D", NS + "Divisibility and Remainders", 40,
  r"""Step 1: For $n=4$, $\tfrac{4!}{3!}=4$, which is not divisible by 6, so 1 is false.
Step 2: For $n=5$, $\tfrac{5!}{3!}+3=23$, which is not divisible by 7, so 2 is false.
Answer: (d)""", pattern=S2, theme="Divisibility of n factorial over 3 factorial")

Q(49, r"""In how many ways can a team of 5 players be selected out of 9 players so as to exclude two particular players?""",
  ["14", "21", "35", "42"], "B", "Algebra > Permutations and Combinations > Combinations", 20,
  r"""Step 1: The two particular players are left out, so choose 5 from the remaining 7.
Step 2: $C(7,5)=21$.
Answer: (b)""", theme="Selection with two players excluded")

Q(50, r"""In the expansion of $\left(x+\dfrac1x\right)^{2n}$, what is the $(n+1)^{\text{th}}$ term from the end (when arranged in descending powers of $x$)?""",
  [r"$C(2n,n)\,x$", r"$C(2n,n-1)\,x$", r"$C(2n,n)$", r"$C(2n,n-1)$"], "C", "Algebra > Binomial Theorem > Coefficients and Middle Terms", 40,
  r"""Step 1: The expansion has $2n+1$ terms, so the $(n+1)^{\text{th}}$ term from the end is also the $(n+1)^{\text{th}}$ from the start: the middle term.
Step 2: The middle term is $C(2n,n)x^{n}x^{-n}=C(2n,n)$.
Answer: (c)""", theme="Middle term of a symmetric expansion")

Q(51, r"""If the sum of the first 9 terms of an AP is equal to sum of the first 11 terms, then what is the sum of the first 20 terms?""",
  ["20", "10", "2", "0"], "D", AP, 30,
  r"""Step 1: $S_{11}-S_9=a_{10}+a_{11}=0$.
Step 2: $S_{20}=\tfrac{20}2\,(a_1+a_{20})=10\,(a_{10}+a_{11})=0$.
Answer: (d)""", theme="Equal partial sums of an AP")

Q(52, r"""If the $5^{\text{th}}$ term of an AP is $\dfrac1{10}$ and its $10^{\text{th}}$ term is $\dfrac15$, then what is the sum of first 50 terms?""",
  ["25", "25.5", "26", "6.5"], "B", AP, 40,
  r"""Step 1: $5d=\tfrac15-\tfrac1{10}=\tfrac1{10}$, so $d=\tfrac1{50}$ and $a=\tfrac1{10}-\tfrac4{50}=\tfrac1{50}$.
Step 2: The $n^{\text{th}}$ term is $\tfrac n{50}$, so $S_{50}=\dfrac1{50}\cdot\dfrac{50\cdot51}2=25.5$.
Answer: (b)""", theme="Sum of an AP from two given terms")

Q(53, r"""What is $(1110011)_2\div(10111)_2$ equal to?""",
  [r"$(101)_2$", r"$(1001)_2$", r"$(111)_2$", r"$(1011)_2$"], "A", NS + "Binary and Decimal Systems", 30,
  r"""Step 1: $(1110011)_2=115$ and $(10111)_2=23$.
Step 2: $115\div23=5=(101)_2$.
Answer: (a)""", theme="Division of binary numbers")

Q(54, r"""If $x^3+y^3=(100010111)_2$ and $x+y=(11111)_2$, then what is $(x-y)^2+xy$ equal to?""",
  [r"$(1101)_2$", r"$(1001)_2$", r"$(1011)_2$", r"$(1111)_2$"], "B", NS + "Binary and Decimal Systems", 45,
  r"""Step 1: $x^3+y^3=279$ and $x+y=31$, so $x^2-xy+y^2=\tfrac{279}{31}=9$.
Step 2: $(x-y)^2+xy=x^2-xy+y^2=9=(1001)_2$.
Answer: (b)""", theme="Cubes sum identity with binary data")

Q(55, r"""Consider the inequations $5x-4y+12<0$, $x+y<2$, $x<0$ and $y>0$. Which one of the following points lies in the common region?""",
  ["$(0,0)$", "$(-2,4)$", "$(-1,4)$", "$(-1,2)$"], "D", "Algebra > Quadratic Equations and Inequalities > Inequalities", 35,
  r"""Step 1: $(0,0)$ fails $x<0$. $(-2,4)$ gives $x+y=2$, not less than 2. $(-1,4)$ gives $x+y=3>2$.
Step 2: $(-1,2)$: $5(-1)-8+12=-1<0$, $x+y=1<2$, $x<0$ and $y>0$, so every condition holds.
Answer: (d)""", theme="Testing points against a system of inequalities")
