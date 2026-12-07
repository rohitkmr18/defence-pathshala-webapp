from qfmt import Q, P, F, W

# NDA II 2023 Mathematics, Set A (DFTK-S-MTH), English pages, Q61-120
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"

P("ii23_int", "Integral I over -2pi to 2pi", r"""Let $I=\displaystyle\int_{-2\pi}^{2\pi}\dfrac{\sin^4x+\cos^4x}{1+3^x}\,dx$.""")
Q(61, r"""What is $\displaystyle\int_0^\pi(\sin^4x+\cos^4x)\,dx$ equal to?""", [r"$\dfrac{3\pi}8$", r"$\dfrac{3\pi}4$", r"$\dfrac{3\pi}2$", r"$3\pi$"], "B", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 45,
  r"""Step 1: $\sin^4x+\cos^4x=1-\tfrac12\sin^22x=\tfrac34+\tfrac14\cos4x$.
Step 2: Over $[0,\pi]$ the cosine term integrates to 0, leaving $\tfrac34\pi=\dfrac{3\pi}4$.
Answer: (b)""", passage="ii23_int", pattern=LS, theme="Integral of sin^4 + cos^4")
Q(62, r"""What is $I$ equal to?""", ["0", r"$\dfrac{3\pi}4$", r"$\dfrac{3\pi}2$", r"$3\pi$"], "C", "Integral Calculus and Differential Equations > Definite Integrals > Properties of Definite Integrals", 55,
  r"""Step 1: Using $\int_{-a}^a\dfrac{f(x)}{1+k^x}dx=\int_0^af(x)\,dx$ for even $f$, $I=\int_0^{2\pi}(\sin^4x+\cos^4x)\,dx$.
Step 2: $2\pi$ is two periods of length $\pi$, so $I=2\cdot\dfrac{3\pi}4=\dfrac{3\pi}2$.
Answer: (c)""", passage="ii23_int", pattern=LS, theme="Even function over 1 plus 3 to the x")

P("ii23_dif", "Piecewise function differentiable at x = 1", r"""Let $f(x)=\begin{cases}ax(x+1)+b,&x<1\\x-1,&1\le x\le2\end{cases}$""")
Q(63, r"""If the function $f(x)$ is differentiable at $x=1$, then what is the value of $(a+b)$?""", [r"$-\dfrac13$", "-1", "0", "1"], "A", "Differential Calculus > Limits and Continuity > Continuity", 50,
  r"""Step 1: Continuity at 1: $2a+b=0$. Differentiability: left derivative $3a=1$, so $a=\tfrac13$.
Step 2: $b=-\tfrac23$, so $a+b=-\tfrac13$.
Answer: (a)""", passage="ii23_dif", pattern=LS, theme="Differentiability of a piecewise function")
Q(64, r"""What is $\displaystyle\lim_{x\to0}f(x)$ equal to?""", [r"$-\dfrac13$", r"$-\dfrac23$", "0", "1"], "B", "Differential Calculus > Limits and Continuity > Limits", 35,
  r"""Step 1: Near $x=0$ the function is $ax(x+1)+b$.
Step 2: The limit is $b=-\dfrac23$.
Answer: (b)""", passage="ii23_dif", pattern=LS, theme="Limit from the formula on the left piece")

Q(65, r"""If $f(x)=|\ln|x||$ where $0<x<1$, then what is $f'(0.5)$ equal to?""", ["-2", "-1", "0", "2"], "A", "Differential Calculus > Differentiation > Standard Derivatives and Rules", 35,
  r"""Step 1: For $0<x<1$, $\ln x<0$, so $f(x)=-\ln x$.
Step 2: $f'(x)=-\dfrac1x$, so $f'(0.5)=-2$.
Answer: (a)""", theme="Derivative of a modulus of a logarithm")
Q(66, r"""If $f'(x)=\cos(\ln x)$ and $y=f\left(\dfrac{2x-3}x\right)$, then what is $\dfrac{dy}{dx}$ equal to?""", [r"$\cos\left(\ln\left(\dfrac{2x-3}x\right)\right)$", r"$-\dfrac3{x^2}\sin\left(\ln\left(\dfrac{2x-3}x\right)\right)$", r"$\dfrac3{x^2}\cos\left(\ln\left(\dfrac{2x-3}x\right)\right)$", r"$-\dfrac3{x^2}\cos\left(\ln\left(\dfrac{2x-3}x\right)\right)$"], "C", "Differential Calculus > Differentiation > Chain, Implicit and Parametric Differentiation", 40,
  r"""Step 1: With $u=2-\dfrac3x$, $\dfrac{du}{dx}=\dfrac3{x^2}$.
Step 2: $\dfrac{dy}{dx}=f'(u)\dfrac{du}{dx}=\dfrac3{x^2}\cos(\ln u)$.
Answer: (c)""", theme="Chain rule with a given derivative")
Q(67, r"""What is $\displaystyle\int_0^{8\pi}|\sin x|\,dx$ equal to?""", ["2", "4", "8", "16"], "D", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 30,
  r"""Step 1: $|\sin x|$ has period $\pi$ with integral 2 per period.
Step 2: $8\pi$ is 8 periods, so the integral is $16$.
Answer: (d)""", theme="Integral of |sin x| over several periods")
Q(68, r"""What is the area between the curve $f(x)=x|x|$ and x-axis for $x\in[-1,1]$?""", [r"$\dfrac23$", r"$\dfrac12$", r"$\dfrac14$", r"$\dfrac13$"], "A", "Integral Calculus and Differential Equations > Area under Curves > Area between Curve and Axis", 35,
  r"""Step 1: The curve is odd; the area on each side is $\int_0^1x^2dx=\tfrac13$.
Step 2: Total area $=2\cdot\tfrac13=\dfrac23$.
Answer: (a)""", theme="Area under x|x|")
Q(69, r"""What are the order and the degree respectively of the differential equation $x^2\left(\dfrac{d^3y}{dx^3}\right)^2+\left(\dfrac{dy}{dx}\right)^4+\sin x=0$?""", ["3, 4", "1, 4", "2, 2", "3, 2"], "D", "Integral Calculus and Differential Equations > Differential Equations > Order and Degree", 25,
  r"""Step 1: The highest derivative is $\dfrac{d^3y}{dx^3}$, so the order is 3.
Step 2: It appears squared, so the degree is 2.
Answer: (d)""", theme="Order and degree")
Q(70, r"""What is the differential equation of all parabolas of the type $y^2=4a(x-b)$?""", [r"$\dfrac{d^2y}{dx^2}+\left(\dfrac{dy}{dx}\right)^2=0$", r"$\dfrac{d^2y}{dx^2}+x^2\left(\dfrac{dy}{dx}\right)^2=0$", r"$y^2\dfrac{d^2y}{dx^2}+\left(\dfrac{dy}{dx}\right)^2=0$", r"$y\dfrac{d^2y}{dx^2}+\left(\dfrac{dy}{dx}\right)^2=0$"], "D", "Integral Calculus and Differential Equations > Differential Equations > Formation", 40,
  r"""Step 1: Differentiate: $2yy'=4a$. Differentiate again: $2y'^2+2yy''=0$.
Step 2: So $yy''+y'^2=0$.
Answer: (d)""", theme="Eliminating two constants from a parabola family")

P("ii23_ap", "AP with a sum of selected terms equal to 300", r"""Let $a_1,a_2,a_3,\dots$ be in AP such that $a_1+a_5+a_{10}+a_{15}+a_{20}+a_{25}+a_{30}+a_{34}=300$.""")
Q(71, r"""What is $a_1+a_5-a_{10}-a_{15}-a_{20}-a_{25}+a_{30}+a_{34}$ equal to?""", ["0", "25", "125", "250"], "A", "Algebra > Sequences and Series > Arithmetic Progression", 45,
  r"""Step 1: Terms equidistant from the ends add to the same value: $a_1+a_{34}=a_5+a_{30}=a_{10}+a_{25}=a_{15}+a_{20}=S$.
Step 2: The given sum is $4S=300$, so $S=75$. The asked sum is $S+S-S-S=0$.
Answer: (a)""", passage="ii23_ap", pattern=LS, theme="Equidistant terms of an AP")
Q(72, r"""What is $\displaystyle\sum_{n=1}^{34}a_n$ equal to?""", ["900", "1025", "1200", "1275"], "D", "Algebra > Sequences and Series > Arithmetic Progression", 35,
  r"""Step 1: $a_1+a_{34}=75$.
Step 2: $\sum_{n=1}^{34}a_n=\dfrac{34}2\cdot75=1275$.
Answer: (d)""", passage="ii23_ap", pattern=LS, theme="Sum of an AP from end terms")

P("ii23_cs", "Products of cosines p and q", r"""Let $p=\cos\left(\dfrac\pi5\right)\cos\left(\dfrac{2\pi}5\right)$ and $q=\cos\left(\dfrac{4\pi}5\right)\cos\left(\dfrac{8\pi}5\right)$.""")
Q(73, r"""What is the value of $p+q$?""", [r"$-\dfrac12$", r"$-\dfrac14$", "0", r"$\dfrac12$"], "C", "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 45,
  r"""Step 1: $\cos\dfrac\pi5\cos\dfrac{2\pi}5=\dfrac14$ (multiply by $\sin\dfrac\pi5$ and use the double-angle formula repeatedly).
Step 2: $\cos\dfrac{4\pi}5=-\cos\dfrac\pi5$ and $\cos\dfrac{8\pi}5=\cos\dfrac{2\pi}5$, so $q=-\dfrac14$ and $p+q=0$.
Answer: (c)""", passage="ii23_cs", pattern=LS, theme="Product of cosines of multiples of 36 degrees")
Q(74, r"""What is the value of $pq$?""", [r"$-\dfrac1{16}$", r"$-\dfrac14$", r"$\dfrac14$", r"$\dfrac1{16}$"], "A", "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 35,
  r"""Step 1: $p=\dfrac14$ and $q=-\dfrac14$.
Step 2: $pq=-\dfrac1{16}$.
Answer: (a)""", passage="ii23_cs", pattern=LS, theme="Product of the two cosine products")

P("ii23_tn", "p and q in terms of tan x", r"""Let $p=\dfrac13-\dfrac{\tan3x}{\tan x}$ and $q=1-3\tan^2x$, $0<x<\pi$, $x\ne\dfrac\pi2$.""")
Q(75, r"""What is $pq$ equal to?""", ["1", "2", r"$\dfrac83$", r"$-\dfrac83$"], "D", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 55,
  r"""Step 1: $\dfrac{\tan3x}{\tan x}=\dfrac{3-t^2}{1-3t^2}$ with $t=\tan x$, so $p=\dfrac{(1-3t^2)-3(3-t^2)}{3(1-3t^2)}=\dfrac{-8}{3(1-3t^2)}$.
Step 2: Hence $pq=-\dfrac83$.
Answer: (d)""", passage="ii23_tn", pattern=LS, theme="Product from the triple-angle tangent")
Q(76, r"""For how many values of $x$ does $\dfrac1p$ become zero?""", ["No value", "Only one value", "Only two values", "Only three values"], "A", "Trigonometry > Trigonometric Equations > Number of Solutions in an Interval", 60,
  r"""Step 1: $\dfrac1p=-\dfrac{3(1-3t^2)}8$ is zero only when $\tan^2x=\tfrac13$, i.e. $x=\dfrac\pi6$ or $\dfrac{5\pi}6$.
Step 2: At these points $\tan3x$ is undefined, so $p$ itself is undefined and $\dfrac1p$ is not defined there. No admissible value.
Answer: (a)""", passage="ii23_tn", pattern=LS, theme="Zeros of the reciprocal at points where the expression is undefined")

P("ii23_sx", "sin x + sin y = root 3 (cos y - cos x)", r"""Let $\sin x+\sin y=\sqrt3(\cos y-\cos x)$; $x+y=\dfrac\pi2$, $0<x,y<\dfrac\pi2$.""")
Q(77, r"""What is a value of $\sin3x+\sin3y$?""", ["-1", "0", "1", "3"], "B", "Trigonometry > Trigonometric Equations > General Solutions", 55,
  r"""Step 1: With $y=\dfrac\pi2-x$: $\sin x+\cos x=\sqrt3(\sin x-\cos x)$, so $\tan x=2+\sqrt3$ and $x=75^\circ$, $y=15^\circ$.
Step 2: $\sin225^\circ+\sin45^\circ=-\dfrac{\sqrt2}2+\dfrac{\sqrt2}2=0$.
Answer: (b)""", passage="ii23_sx", pattern=LS, theme="Solving for x and y from a sine-cosine relation")
Q(78, r"""What is a value of $\cos^3x+\cos^3y$?""", [r"$\dfrac{3\sqrt3}8$", r"$\dfrac{3\sqrt6}8$", r"$\dfrac{3\sqrt6}4$", "1"], "B", "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles", 55,
  r"""Step 1: $\cos75^\circ+\cos15^\circ=\dfrac{\sqrt6}2$ and $\cos75^\circ\cos15^\circ=\dfrac14$.
Step 2: $a^3+b^3=(a+b)^3-3ab(a+b)=\dfrac{3\sqrt6}4-\dfrac{3\sqrt6}8=\dfrac{3\sqrt6}8$.
Answer: (b)""", passage="ii23_sx", pattern=LS, theme="Sum of cubes of cosines of 75 and 15 degrees")

P("ii23_tri", "Triangle with angles in ratio 3 : 5 : 4", r"""The angles A, B and C of a triangle ABC are in the ratio $3:5:4$.""")
Q(79, r"""What is the value of $a+b+\sqrt2c$ equal to?""", ["3a", "2b", "3b", "2c"], "C", "Trigonometry > Properties of Triangles > Sine and Cosine Rules", 55,
  r"""Step 1: The angles are $45^\circ,75^\circ,60^\circ$; the sides are proportional to $\sin45^\circ,\sin75^\circ,\sin60^\circ$.
Step 2: With sides $k\left(\tfrac{\sqrt2}2,\tfrac{\sqrt6+\sqrt2}4,\tfrac{\sqrt3}2\right)$: $a+b+\sqrt2c=\dfrac{3k(\sqrt2+\sqrt6)}4=3b$.
Answer: (c)""", passage="ii23_tri", pattern=LS, theme="Sides of a 45-75-60 triangle")
Q(80, r"""What is the ratio of $a^2:b^2:c^2$?""", [r"$2:2+\sqrt3:3$", r"$2:2-\sqrt3:2$", r"$2:2+\sqrt3:2$", r"$2:2-\sqrt3:3$"], "A", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 50,
  r"""Step 1: $\sin^245^\circ=\tfrac12$, $\sin^275^\circ=\dfrac{2+\sqrt3}4$, $\sin^260^\circ=\tfrac34$.
Step 2: Multiplying by 4 gives $2:2+\sqrt3:3$.
Answer: (a)""", passage="ii23_tri", pattern=LS, theme="Squares of sides from sine values")

Q(81, r"""What is the equation of directrix of parabola $y^2=4bx$, where $b<0$ and $b^2+b-2=0$?""", ["x + 1 = 0", "x - 2 = 0", "x - 1 = 0", "x + 2 = 0"], "B", "Analytical Geometry > Conic Sections > Parabola", 40,
  r"""Step 1: $b^2+b-2=0$ gives $b=1$ or $-2$; $b<0$ forces $b=-2$.
Step 2: The parabola $y^2=4bx$ has directrix $x=-b=2$, i.e. $x-2=0$.
Answer: (b)""", theme="Directrix after choosing the root of b")
Q(82, r"""The points $(-a,-b)$, $(0,0)$, $(a,b)$ and $(a^2,ab)$ are:""", ["lying on the same circle", "vertices of a square", "vertices of a parallelogram that is not a square", "collinear"], "D", "Analytical Geometry > Coordinate Geometry Basics > Distance and Section Formula", 40,
  r"""Step 1: The first three points lie on the line $y=\dfrac bax$.
Step 2: For $(a^2,ab)$: $\dfrac{ab}{a^2}=\dfrac ba$, so it lies on the same line. All four are collinear.
Answer: (d)""", theme="Collinearity of four points")
Q(83, r"""Given that $16p^2+49q^2-4r^2-56pq=0$. Which one of the following is a point on a pair of straight lines $(px+qy+r)(px+qy-r)=0$?""", [r"$\left(2,\dfrac72\right)$", r"$\left(2,-\dfrac72\right)$", r"$(4,-7)$", r"$(4,7)$"], "B", "Analytical Geometry > Straight Lines > Concurrency and Families of Lines", 55,
  r"""Step 1: $(4p-7q)^2=4r^2$, so $4p-7q=\pm2r$.
Step 2: At $\left(2,-\tfrac72\right)$, $px+qy=2p-\tfrac72q=\tfrac12(4p-7q)=\pm r$, so the point lies on one of the lines.
Answer: (b)""", theme="A point satisfying a condition on the coefficients")
Q(84, r"""If $3x+y-5=0$ is the equation of a chord of the circle $x^2+y^2-25=0$, then what are the coordinates of the mid-point of the chord?""", [r"$\left(\dfrac34,\dfrac14\right)$", r"$\left(\dfrac32,\dfrac12\right)$", r"$\left(\dfrac34,-\dfrac14\right)$", r"$\left(\dfrac32,-\dfrac12\right)$"], "B", "Analytical Geometry > Circles > Chords and Intersections", 45,
  r"""Step 1: The mid-point is the foot of the perpendicular from the centre $(0,0)$: $(3t,t)$ with $9t+t=5$, so $t=\tfrac12$.
Step 2: The mid-point is $\left(\dfrac32,\dfrac12\right)$.
Answer: (b)""", theme="Midpoint of a chord")

Q(85, r"""Consider the following in respect of the equation $\dfrac{x^2}{24-k}+\dfrac{y^2}{k-16}=2$.

1. The equation represents an ellipse if $k=19$.

2. The equation represents a hyperbola if $k=12$.

3. The equation represents a circle if $k=20$.

How many of the statements given above are correct?""", ["Only one", "Only two", "All three", "None"], "C", "Analytical Geometry > Conic Sections > Ellipse", 45,
  r"""Step 1: $k=19$: denominators 5 and 3, both positive and unequal: an ellipse.
Step 2: $k=12$: denominators 12 and $-4$: a hyperbola. $k=20$: denominators 4 and 4: a circle. All three are correct.
Answer: (c)""", pattern=SC, theme="Type of conic from a parameter")
Q(86, r"""Consider the following statements in respect of hyperbola $\dfrac{x^2}{\cos^2\theta}-\dfrac{y^2}{\sin^2\theta}=1$:

1. The two foci are independent of $\theta$.

2. The eccentricity is $\sec\theta$.

3. The distance between the two foci is 2 units.

How many of the statements given above are correct?""", ["Only one", "Only two", "All three", "None"], "C", "Analytical Geometry > Conic Sections > Hyperbola", 45,
  r"""Step 1: $c^2=\cos^2\theta+\sin^2\theta=1$, so the foci are $(\pm1,0)$ for every $\theta$ and the distance between them is 2.
Step 2: $e=\dfrac ca=\dfrac1{\cos\theta}=\sec\theta$. All three are correct.
Answer: (c)""", pattern=SC, theme="Foci of a hyperbola with trigonometric semi-axes")
Q(87, r"""Consider the following in respect of the circle $4x^2+4y^2-4ax-4ay+a^2=0$:

1. The circle touches both the axes.

2. The diameter of the circle is $2a$.

3. The centre of the circle lies on the line $x+y=a$.

How many of the statements given above are correct?""", ["Only one", "Only two", "All three", "None"], "B", "Analytical Geometry > Circles > Equation and Parameters", 45,
  r"""Step 1: The circle is $x^2+y^2-ax-ay+\dfrac{a^2}4=0$: centre $\left(\tfrac a2,\tfrac a2\right)$, radius $\dfrac{|a|}2$.
Step 2: It touches both axes (distance to each axis equals the radius) and the centre lies on $x+y=a$. The diameter is $|a|$, not $2a$, so statement 2 is false. Two are correct.
Answer: (b)""", pattern=SC, theme="Properties of a circle from its equation")
Q(88, r"""For what values of $k$ is the line $(k-3)x-(5-k^2)y+k^2-7k+6=0$ parallel to the line $x+y=1$?""", ["-1, 1", "-1, 2", "1, -2", "2, -2"], "B", "Analytical Geometry > Straight Lines > Slope and Equations of a Line", 45,
  r"""Step 1: Parallel to $x+y=1$ means slope $-1$: $\dfrac{k-3}{5-k^2}=-1$, so $k-3=k^2-5$, i.e. $k^2-k-2=0$.
Step 2: $k=2$ or $k=-1$ (neither makes the line coincide with $x+y=1$).
Answer: (b)""", theme="Parallel lines and the parameter")
Q(89, r"""The line $x+y=4$ cuts the line joining $P(-1,1)$ and $Q(5,7)$ at $R$. What is $PR:RQ$ equal to?""", ["1 : 1", "1 : 2", "2 : 1", "1 : 3"], "B", "Analytical Geometry > Coordinate Geometry Basics > Distance and Section Formula", 40,
  r"""Step 1: If $PR:RQ=\lambda:1$, then $R=\left(\dfrac{5\lambda-1}{\lambda+1},\dfrac{7\lambda+1}{\lambda+1}\right)$.
Step 2: $x+y=4$ gives $12\lambda=4(\lambda+1)$, so $\lambda=\tfrac12$ and the ratio is $1:2$.
Answer: (b)""", theme="Ratio in which a line divides a segment")
Q(90, r"""What is the sum of the intercepts of the line whose perpendicular distance from origin is 4 units and the angle which the normal makes with positive direction of x-axis is $15^\circ$?""", ["8", r"$4\sqrt6$", r"$8\sqrt6$", "16"], "C", "Analytical Geometry > Straight Lines > Slope and Equations of a Line", 50,
  r"""Step 1: The normal form is $x\cos15^\circ+y\sin15^\circ=4$, with intercepts $\dfrac4{\cos15^\circ}$ and $\dfrac4{\sin15^\circ}$.
Step 2: Their sum is $\dfrac{4(\sin15^\circ+\cos15^\circ)}{\sin15^\circ\cos15^\circ}=\dfrac{4\cdot\sqrt6/2}{1/4}=8\sqrt6$.
Answer: (c)""", theme="Intercepts from the normal form")

Q(91, r"""What is the length of projection of the vector $\hat i+2\hat j+3\hat k$ on the vector $2\hat i+3\hat j-2\hat k$?""", [r"$\dfrac1{\sqrt{17}}$", r"$\dfrac2{\sqrt{17}}$", r"$\dfrac3{\sqrt{17}}$", r"$\dfrac2{\sqrt{14}}$"], "B", "Vector Algebra > Vectors > Scalar (Dot) Product", 30,
  r"""Step 1: Dot product $=2+6-6=2$ and $|2\hat i+3\hat j-2\hat k|=\sqrt{17}$.
Step 2: The projection length is $\dfrac2{\sqrt{17}}$.
Answer: (b)""", theme="Scalar projection")
Q(92, r"""If $(\vec a\times\vec b)^2+(\vec a\cdot\vec b)^2=144$ and $|\vec b|=4$, then what is the value of $|\vec a|$?""", ["3", "4", "5", "6"], "A", "Vector Algebra > Vectors > Vector (Cross) Product", 35,
  r"""Step 1: $|\vec a\times\vec b|^2+(\vec a\cdot\vec b)^2=|\vec a|^2|\vec b|^2$.
Step 2: $|\vec a|^2\cdot16=144$, so $|\vec a|=3$.
Answer: (a)""", theme="Lagrange identity")
Q(93, r"""If $\theta$ is the angle between vectors $\vec a$ and $\vec b$ such that $\vec a\cdot\vec b\ge0$, then which one of the following is correct?""", [r"$0\le\theta\le\pi$", r"$\dfrac\pi2\le\theta\le\pi$", r"$0\le\theta\le\dfrac\pi2$", r"$0<\theta<\dfrac\pi2$"], "C", "Vector Algebra > Vectors > Scalar (Dot) Product", 25,
  r"""Step 1: $\vec a\cdot\vec b=|\vec a||\vec b|\cos\theta\ge0$ means $\cos\theta\ge0$.
Step 2: With $0\le\theta\le\pi$ this gives $0\le\theta\le\dfrac\pi2$.
Answer: (c)""", theme="Sign of the dot product and the angle")
Q(94, r"""The vectors $60\hat i+3\hat j$, $40\hat i-8\hat j$ and $\beta\hat i-52\hat j$ are collinear if:""", [r"$\beta=20$", r"$\beta=40$", r"$\beta=-40$", r"$\beta=26$"], "C", "Vector Algebra > Vectors > Basics and Position Vectors", 55,
  r"""Step 1: Read as position vectors, the three points $(60,3)$, $(40,-8)$, $(\beta,-52)$ must lie on one line. The first two give slope $\dfrac{11}{20}$.
Step 2: $\dfrac{-8+52}{40-\beta}=\dfrac{11}{20}$ gives $40-\beta=80$, so $\beta=-40$.
Answer: (c)""", theme="Collinear points given as position vectors")
Q(95, r"""Consider the following in respect of the vectors $\vec a=(0,1,1)$ and $\vec b=(1,0,1)$:

1. The number of unit vectors perpendicular to both $\vec a$ and $\vec b$ is only one.

2. The angle between the vectors is $\dfrac\pi3$.

Which of the statements given above is/are correct?""", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", "Vector Algebra > Vectors > Vector (Cross) Product", 40,
  r"""Step 1: Two unit vectors, $\pm\dfrac{\vec a\times\vec b}{|\vec a\times\vec b|}$, are perpendicular to both: statement 1 is false.
Step 2: $\cos\theta=\dfrac{\vec a\cdot\vec b}{|\vec a||\vec b|}=\dfrac12$, so $\theta=\dfrac\pi3$: statement 2 is true.
Answer: (b)""", pattern=S2, theme="Unit normals and the angle between two vectors")
Q(96, r"""If L is the line with direction ratios $\langle3,-2,6\rangle$ and passing through $(1,-1,1)$, then what are the coordinates of the points on L whose distance from $(1,-1,1)$ is 2 units?""", [r"$\left(-\dfrac{11}7,\dfrac{13}7,\dfrac{19}7\right)$ and $\left(\dfrac17,\dfrac37,\dfrac57\right)$", r"$\left(\dfrac{19}7,-\dfrac{11}7,\dfrac{13}7\right)$ and $\left(-\dfrac17,\dfrac37,-\dfrac57\right)$", r"$\left(\dfrac{13}7,\dfrac{11}7,\dfrac{19}7\right)$ and $\left(-\dfrac17,-\dfrac37,\dfrac57\right)$", r"$\left(\dfrac{13}7,-\dfrac{11}7,\dfrac{19}7\right)$ and $\left(\dfrac17,-\dfrac37,-\dfrac57\right)$"], "D", "Analytical Geometry > Three-dimensional Geometry > Line in Space", 50,
  r"""Step 1: The direction cosines are $\left(\tfrac37,-\tfrac27,\tfrac67\right)$ since $\sqrt{9+4+36}=7$.
Step 2: Points at distance 2: $(1,-1,1)\pm2\left(\tfrac37,-\tfrac27,\tfrac67\right)=\left(\tfrac{13}7,-\tfrac{11}7,\tfrac{19}7\right)$ and $\left(\tfrac17,-\tfrac37,-\tfrac57\right)$.
Answer: (d)""", theme="Points at a given distance along a line")
Q(97, r"""Which one of the planes is parallel to the line $\dfrac{x-2}3=\dfrac{y-3}4=\dfrac{z-4}5$?""", ["2x + 2y + z - 1 = 0", "2x - y - 2z + 5 = 0", "2x + 2y - 2z + 1 = 0", "x - 2y + z - 1 = 0"], "D", "Analytical Geometry > Three-dimensional Geometry > Equation of a Plane", 40,
  r"""Step 1: The line has direction $(3,4,5)$; a parallel plane has its normal perpendicular to it.
Step 2: For $x-2y+z-1=0$: $3-8+5=0$. The others give $19,-8,4$. The point $(2,3,4)$ is not on this plane, so the line is parallel to it.
Answer: (d)""", theme="Plane parallel to a line")
Q(98, r"""What is the angle between the lines $2x=3y=-z$ and $6x=-y=-4z$?""", [r"$0^\circ$", r"$30^\circ$", r"$60^\circ$", r"$90^\circ$"], "D", "Analytical Geometry > Three-dimensional Geometry > Distance and Angle in Space", 45,
  r"""Step 1: The directions are $(3,2,-6)$ and $(2,-12,-3)$.
Step 2: Their dot product is $6-24+18=0$, so the lines are perpendicular.
Answer: (d)""", theme="Angle between lines in symmetric form")
Q(99, r"""What is the equation of the sphere concentric with the sphere $x^2+y^2+z^2-2x-6y-8z-5=0$ and which passes through the origin?""", [r"$x^2+y^2+z^2-2x-8z=0$", r"$x^2+y^2+z^2-2x-6y=0$", r"$x^2+y^2+z^2-6y-8z=0$", r"$x^2+y^2+z^2-2x-6y-8z=0$"], "D", "Analytical Geometry > Three-dimensional Geometry > Equation of a Plane", 35,
  r"""Step 1: A concentric sphere differs only in the constant term.
Step 2: Passing through the origin makes the constant 0: $x^2+y^2+z^2-2x-6y-8z=0$.
Answer: (d)""", theme="Concentric sphere through the origin")
Q(100, r"""A point P lies on the line joining $A(1,2,3)$ and $B(2,10,1)$. If z-coordinate of P is 7, what is the sum of other two coordinates?""", ["-15", "-13", "-11", "-9"], "A", "Analytical Geometry > Three-dimensional Geometry > Line in Space", 40,
  r"""Step 1: $P=A+t(B-A)=(1+t,2+8t,3-2t)$; $3-2t=7$ gives $t=-2$.
Step 2: $P=(-1,-14,7)$, so the other two coordinates sum to $-15$.
Answer: (a)""", theme="Point on a line from one coordinate")

Q(101, r"""The sum of deviations of $n$ numbers from 10 and 20 are $p$ and $q$ respectively. If $(p-q)^2=10000$, then what is the value of $n$?""", ["10", "20", "50", "100"], "A", "Statistics > Measures of Dispersion > Range and Mean Deviation", 40,
  r"""Step 1: $p-q=\sum(x-10)-\sum(x-20)=10n$.
Step 2: $100n^2=10000$ gives $n=10$.
Answer: (a)""", theme="Difference of sums of deviations")
Q(102, r"""If $\bar X=20$ is the mean of 10 observations $x_1,x_2,\dots,x_{10}$; then what is the value of $\displaystyle\sum_{i=1}^{10}\left(\dfrac{3x_i-4}5\right)$?""", ["0", "12", "112", "1012"], "C", "Statistics > Measures of Central Tendency > Mean", 30,
  r"""Step 1: $\sum x_i=200$.
Step 2: $\dfrac{3\cdot200-4\cdot10}5=\dfrac{560}5=112$.
Answer: (c)""", theme="Sum of a linear transformation")
Q(103, r"""If the mean and the sum of squares of 10 observations are 40 and 16160 respectively, then what is the standard deviation?""", ["16", "6", "5", "4"], "D", "Statistics > Measures of Dispersion > Variance and Standard Deviation", 35,
  r"""Step 1: Variance $=\dfrac{16160}{10}-40^2=1616-1600=16$.
Step 2: Standard deviation $=4$.
Answer: (d)""", theme="Standard deviation from mean and sum of squares")
Q(104, r"""Three dice are thrown. What is the probability of getting a sum which is a perfect square?""", [r"$\dfrac{17}{108}$", r"$\dfrac5{108}$", r"$\dfrac{19}{108}$", r"$\dfrac{23}{108}$"], "A", "Probability > Classical Probability > Events and Sample Space", 55,
  r"""Step 1: The possible sums 3 to 18 include the squares 4, 9, 16 with 3, 25 and 6 ways respectively.
Step 2: $\dfrac{3+25+6}{216}=\dfrac{34}{216}=\dfrac{17}{108}$.
Answer: (a)""", theme="Sum of three dice a perfect square")
Q(105, r"""A, B, C and D are mutually exclusive and exhaustive events. If $2P(A)=3P(B)=4P(C)=5P(D)$, then what is $77P(A)$ equal to?""", ["12", "15", "20", "30"], "D", "Probability > Classical Probability > Addition and Multiplication Rules", 40,
  r"""Step 1: Let each equal $k$: $k\left(\tfrac12+\tfrac13+\tfrac14+\tfrac15\right)=1$, so $\dfrac{77k}{60}=1$.
Step 2: $P(A)=\dfrac k2=\dfrac{30}{77}$, so $77P(A)=30$.
Answer: (d)""", theme="Probabilities in a fixed ratio summing to one")
Q(106, r"""Two distinct natural numbers from 1 to 9 are picked at random. What is the probability that their product has 1 in its unit place?""", [r"$\dfrac1{81}$", r"$\dfrac1{72}$", r"$\dfrac1{18}$", r"$\dfrac1{36}$"], "D", "Probability > Classical Probability > Events and Sample Space", 45,
  r"""Step 1: A product of distinct numbers from 1 to 9 ends in 1 only for $3\times7=21$.
Step 2: One favourable pair out of $\binom92=36$ gives $\dfrac1{36}$.
Answer: (d)""", theme="Unit digit of a product")
Q(107, r"""Two dice are thrown. What is the probability that difference of numbers on them is 2 or 3?""", [r"$\dfrac7{36}$", r"$\dfrac7{18}$", r"$\dfrac5{18}$", r"$\dfrac{11}{36}$"], "B", "Probability > Classical Probability > Events and Sample Space", 40,
  r"""Step 1: Difference 2 occurs in 8 outcomes and difference 3 in 6 outcomes.
Step 2: $\dfrac{14}{36}=\dfrac7{18}$.
Answer: (b)""", theme="Difference of two dice")
Q(108, r"""What is the mean of the numbers $1,2,3,\dots,10$ with frequencies ${}^9C_0,{}^9C_1,{}^9C_2,\dots,{}^9C_9$, respectively?""", [r"$1.1\times2^8$", r"$1.2\times7^4$", "5.5", "0.55"], "C", "Statistics > Measures of Central Tendency > Mean", 50,
  r"""Step 1: $\sum f=2^9=512$ and $\sum(j+1)\,{}^9C_j=9\cdot2^8+2^9=2816$.
Step 2: Mean $=\dfrac{2816}{512}=5.5$.
Answer: (c)""", theme="Mean with binomial-coefficient frequencies")
Q(109, r"""The probability that a person recovers from a disease is 0.8. What is the probability that exactly 2 persons out of 5 will recover from the disease?""", ["0.00512", "0.02048", "0.2048", "0.0512"], "D", "Probability > Probability Distributions > Binomial Distribution", 35,
  r"""Step 1: $P=\binom52(0.8)^2(0.2)^3$.
Step 2: $=10\times0.64\times0.008=0.0512$.
Answer: (d)""", theme="Binomial probability of exactly two successes")
Q(110, r"""Suppose that there is a chance for a newly constructed building to collapse, whether the design is faulty or not. The chance that the design is faulty is 10%. The chance that the building collapses is 95% if the design is faulty, otherwise it is 45%. If it is seen that the building has collapsed, then what is the probability that it is due to faulty design?""", ["0.10", "0.19", "0.45", "0.95"], "B", "Probability > Conditional Probability > Bayes' Theorem", 50,
  r"""Step 1: $P(\text{collapse})=0.1\times0.95+0.9\times0.45=0.095+0.405=0.5$.
Step 2: $P(\text{faulty}\mid\text{collapse})=\dfrac{0.095}{0.5}=0.19$.
Answer: (b)""", theme="Bayes theorem for a faulty design")

Q(111, r"""If $r$ is the coefficient of correlation between $x$ and $y$, then what is the correlation coefficient between $(3x+4)$ and $(-3y+3)$?""", ["-r", "r", r"$\sqrt3r$", r"$-\sqrt3r$"], "A", "Statistics > Correlation > Correlation Coefficient", 30,
  r"""Step 1: The coefficient is unaffected by shifting and by positive scaling.
Step 2: Multiplying $y$ by $-3$ flips the sign, so the coefficient is $-r$.
Answer: (a)""", theme="Correlation under change of origin and scale")
Q(112, r"""A fair coin is tossed 6 times. What is the probability of getting a result in the 6th toss which is different from those obtained in the first five tosses?""", [r"$\dfrac7{16}$", r"$\dfrac1{16}$", r"$\dfrac1{32}$", r"$\dfrac1{64}$"], "C", "Probability > Classical Probability > Addition and Multiplication Rules", 45,
  r"""Step 1: The first five tosses must all be the same (HHHHH or TTTTT) and the sixth the other face.
Step 2: Two sequences out of 64 favour this: $\dfrac2{64}=\dfrac1{32}$.
Answer: (c)""", theme="Last toss different from all earlier tosses")
Q(113, r"""If H is the Harmonic Mean of three numbers ${}^{10}C_4$, ${}^{10}C_5$ and ${}^{10}C_6$, then what is the value of $\dfrac{270}H$?""", ["1", r"$\dfrac{14}{17}$", r"$\dfrac{17}{14}$", r"$\dfrac1{31}$"], "C", "Statistics > Measures of Central Tendency > Mean", 45,
  r"""Step 1: The numbers are 210, 252, 210, so $\dfrac3H=\dfrac1{210}+\dfrac1{252}+\dfrac1{210}=\dfrac{17}{1260}$ and $H=\dfrac{3780}{17}$.
Step 2: $\dfrac{270}H=\dfrac{270\cdot17}{3780}=\dfrac{17}{14}$.
Answer: (c)""", theme="Harmonic mean of binomial coefficients")
Q(114, r"""In a class, there are $n$ students including the students P and Q. What is the probability that P and Q sit together if seats are assigned randomly?""", [r"$\dfrac1n$", r"$\dfrac2n$", r"$\dfrac4n$", r"$\dfrac1{2n}$"], "B", "Probability > Classical Probability > Events and Sample Space", 45,
  r"""Step 1: With the seats in a row, the number of arrangements with P and Q adjacent is $2(n-1)!$ out of $n!$.
Step 2: The probability is $\dfrac2n$.
Answer: (b)""", theme="Two students adjacent in a row")
Q(115, r"""In a Binomial distribution $B(n,p)$, $n=6$ and $9P(X=4)=P(X=2)$. What is $p$ equal to?""", [r"$\dfrac14$", r"$\dfrac12$", r"$\dfrac34$", r"$\dfrac45$"], "A", "Probability > Probability Distributions > Binomial Distribution", 45,
  r"""Step 1: $9\binom64p^4q^2=\binom62p^2q^4$ gives $9p^2=q^2$, so $q=3p$.
Step 2: $p+3p=1$ gives $p=\tfrac14$.
Answer: (a)""", theme="Ratio of binomial probabilities")

P("ii23_ph", "Three boys and three girls in a row", r"""Three boys P, Q, R and three girls S, T, U are to be arranged in a row for a group photograph.""")
Q(116, r"""What is the probability that all three boys sit together?""", [r"$\dfrac15$", r"$\dfrac14$", r"$\dfrac13$", r"$\dfrac1{12}$"], "A", "Probability > Classical Probability > Events and Sample Space", 35,
  r"""Step 1: Treat the boys as one block: $4!\cdot3!=144$ favourable arrangements out of $6!=720$.
Step 2: $\dfrac{144}{720}=\dfrac15$.
Answer: (a)""", passage="ii23_ph", pattern=LS, theme="Boys together in a row")
Q(117, r"""What is the probability that boys and girls sit alternately?""", [r"$\dfrac45$", r"$\dfrac1{10}$", r"$\dfrac56$", r"$\dfrac17$"], "B", "Probability > Classical Probability > Events and Sample Space", 35,
  r"""Step 1: Two patterns (BGBGBG or GBGBGB), each with $3!\cdot3!$ arrangements: 72.
Step 2: $\dfrac{72}{720}=\dfrac1{10}$.
Answer: (b)""", passage="ii23_ph", pattern=LS, theme="Alternate seating of boys and girls")
Q(118, r"""What is the probability that no two girls sit together?""", [r"$\dfrac25$", r"$\dfrac35$", r"$\dfrac1{18}$", r"$\dfrac15$"], "D", "Probability > Classical Probability > Events and Sample Space", 45,
  r"""Step 1: Arrange the boys in $3!$ ways and place the girls in 3 of the 4 gaps: $\binom43\cdot3!$ ways, so $6\cdot24=144$.
Step 2: $\dfrac{144}{720}=\dfrac15$.
Answer: (d)""", passage="ii23_ph", pattern=LS, theme="No two girls adjacent")
Q(119, r"""What is the probability that P and Q take the two end positions?""", [r"$\dfrac1{15}$", r"$\dfrac7{15}$", r"$\dfrac{14}{15}$", r"$\dfrac{11}{45}$"], "A", "Probability > Classical Probability > Events and Sample Space", 35,
  r"""Step 1: P and Q occupy the two ends in 2 ways and the other four people in $4!$ ways: 48.
Step 2: $\dfrac{48}{720}=\dfrac1{15}$.
Answer: (a)""", passage="ii23_ph", pattern=LS, theme="Two named people at the ends")
Q(120, r"""What is the probability that Q and U sit together?""", [r"$\dfrac23$", r"$\dfrac14$", r"$\dfrac56$", r"$\dfrac13$"], "D", "Probability > Classical Probability > Events and Sample Space", 30,
  r"""Step 1: Treat Q and U as a block: $2\cdot5!=240$ arrangements.
Step 2: $\dfrac{240}{720}=\dfrac13$.
Answer: (d)""", passage="ii23_ph", pattern=LS, theme="Two named people together")

F(39, "Key 1 holds only for n >= 2; the item does not state n")
F(76, "1/p = 0 only where p is undefined, so the keyed 'no value' is a judgement")
F(94, "Collinear is applied to points (position vectors); parallel vectors cannot satisfy it")
F(114, "Seating is read as a row; a circular layout would give 2/(n-1)")
