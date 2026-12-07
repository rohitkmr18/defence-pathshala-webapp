from qfmt import Q, P, F, W

# NDA I 2023 Mathematics, Set A (A-ASGT-B-GNL), English pages, Q61-120
S2 = "2-Statement Combination"
SC = "Statement Count"
LS = "Linked Item Set"

P("i23_sph", "Sphere with a given diameter", r"""Let $A(1,-1,2)$ and $B(2,1,-1)$ be the end points of the diameter of the sphere $x^2+y^2+z^2+2ux+2vy+2wz-1=0$.""")
Q(61, r"""What is $u+v+w$ equal to?""", ["-2", "-1", "1", "2"], "A", "Analytical Geometry > Three-dimensional Geometry > Distance and Angle in Space", 45,
  r"""Step 1: The centre is the midpoint of $AB$, $\left(\tfrac32,0,\tfrac12\right)=(-u,-v,-w)$.
Step 2: $u+v+w=-\tfrac32-0-\tfrac12=-2$.
Answer: (a)""", passage="i23_sph", pattern=LS, theme="Centre of a sphere from a diameter")
Q(62, r"""If $P(x,y,z)$ is any point on the sphere, then what is $PA^2+PB^2$ equal to?""", ["15", "14", "13", "6.5"], "B", "Analytical Geometry > Three-dimensional Geometry > Distance and Angle in Space", 40,
  r"""Step 1: $\angle APB=90^\circ$ for a point on the sphere (angle in a semicircle).
Step 2: $PA^2+PB^2=AB^2=1+4+9=14$.
Answer: (b)""", passage="i23_sph", pattern=LS, theme="Sum of squared distances to diameter ends")

P("i23_dr", "Two lines inclined at 45 degrees", r"""Consider two lines whose direction ratios are $(2,-1,2)$ and $(k,3,5)$. They are inclined at an angle $\dfrac\pi4$.""")
Q(63, r"""What is the value of $k$?""", ["4", "2", "1", "-1"], "A", "Analytical Geometry > Three-dimensional Geometry > Direction Cosines and Direction Ratios", 55,
  r"""Step 1: $\cos\dfrac\pi4=\dfrac{2k+7}{3\sqrt{k^2+34}}$, so $2(2k+7)^2=9(k^2+34)$.
Step 2: $k^2-56k+208=0$ gives $k=4$ or $52$; only 4 is an option.
Answer: (a)""", passage="i23_dr", pattern=LS, theme="Angle between lines from direction ratios")
Q(64, r"""What are the direction ratios of a line which is perpendicular to both the lines?""", ["(1, 2, 10)", "(-1, -2, 10)", "(11, 12, -10)", "(11, 2, -10)"], "D", "Analytical Geometry > Three-dimensional Geometry > Line in Space", 40,
  r"""Step 1: Take $(2,-1,2)\times(4,3,5)$ for $k=4$: $(-5-6,\ 8-10,\ 6+4)=(-11,-2,10)$.
Step 2: This is proportional to $(11,2,-10)$.
Answer: (d)""", passage="i23_dr", pattern=LS, theme="Common perpendicular direction")

P("i23_vec", "Vectors a, b, c", r"""Let $\vec a=3\hat i+3\hat j+3\hat k$ and $\vec c=\hat j-\hat k$. Let $\vec b$ be such that $\vec a\cdot\vec b=27$ and $\vec a\times\vec b=9\vec c$.""")
Q(65, r"""What is $\vec b$ equal to?""", [r"$3\hat i+4\hat j+2\hat k$", r"$5\hat i+2\hat j+2\hat k$", r"$5\hat i-2\hat j+6\hat k$", r"$3\hat i+3\hat j+3\hat k$"], "B", "Vector Algebra > Vectors > Vector (Cross) Product", 55,
  r"""Step 1: Let $\vec b=(x,y,z)$. $\vec a\cdot\vec b=27$ gives $x+y+z=9$.
Step 2: $\vec a\times\vec b=3(z-y,\ x-z,\ y-x)=(0,9,-9)$ gives $y=z$ and $x=y+3$.
Step 3: $3y+3=9$, so $\vec b=(5,2,2)$.
Answer: (b)""", passage="i23_vec", pattern=LS, theme="Solving for a vector from dot and cross products")
Q(66, r"""What is the angle between $(\vec a+\vec b)$ and $\vec c$?""", [r"$\dfrac\pi2$", r"$\dfrac\pi3$", r"$\dfrac\pi4$", r"$\dfrac\pi6$"], "A", "Vector Algebra > Vectors > Scalar (Dot) Product", 35,
  r"""Step 1: $\vec a+\vec b=(8,5,5)$ and $\vec c=(0,1,-1)$.
Step 2: The dot product is $5-5=0$, so the angle is $\dfrac\pi2$.
Answer: (a)""", passage="i23_vec", pattern=LS, theme="Angle between a sum and a vector")

P("i23_dc", "Direction angles of a vector", r"""Let a vector $\vec a=4\hat i-8\hat j+\hat k$ make angles $\alpha$, $\beta$, $\gamma$ with the positive directions of $x,y,z$ axes respectively.""")
Q(67, r"""What is $\cos\alpha$ equal to?""", [r"$\dfrac13$", r"$\dfrac49$", r"$\dfrac59$", r"$\dfrac23$"], "B", "Analytical Geometry > Three-dimensional Geometry > Direction Cosines and Direction Ratios", 25,
  r"""Step 1: $|\vec a|=\sqrt{16+64+1}=9$.
Step 2: $\cos\alpha=\dfrac49$.
Answer: (b)""", passage="i23_dc", pattern=LS, theme="Direction cosine of a vector")
Q(68, r"""What is $\cos2\beta+\cos2\gamma$ equal to?""", [r"$-\dfrac{32}{81}$", r"$-\dfrac{16}{81}$", r"$\dfrac{16}{81}$", r"$\dfrac{32}{81}$"], "A", "Analytical Geometry > Three-dimensional Geometry > Direction Cosines and Direction Ratios", 45,
  r"""Step 1: $\cos\beta=-\dfrac89$ and $\cos\gamma=\dfrac19$.
Step 2: $\cos2\beta+\cos2\gamma=2\left(\dfrac{64}{81}+\dfrac1{81}\right)-2=-\dfrac{32}{81}$.
Answer: (a)""", passage="i23_dc", pattern=LS, theme="Double angles of direction angles")

P("i23_ab", "Two points given by position vectors", r"""The position vectors of two points $A$ and $B$ are $\hat i-\hat j$ and $\hat j+\hat k$ respectively.""")
Q(69, r"""Consider the following points:

1. $(-1,-3,1)$

2. $(-1,3,2)$

3. $(-2,5,3)$

Which of the above points lie on the line joining $A$ and $B$?""", ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "B", "Analytical Geometry > Three-dimensional Geometry > Line in Space", 45,
  r"""Step 1: The line is $(1-t,\ -1+2t,\ t)$.
Step 2: $(-1,3,2)$ is $t=2$ and $(-2,5,3)$ is $t=3$; both fit. $(-1,-3,1)$ needs $t=1$ but then $x=0$, so it does not lie on the line.
Answer: (b)""", passage="i23_ab", pattern=LS, theme="Points collinear with two given points")
Q(70, r"""What is the magnitude of $\overrightarrow{AB}$?""", ["2", "3", r"$\sqrt6$", r"$\sqrt3$"], "C", "Vector Algebra > Vectors > Basics and Position Vectors", 20,
  r"""Step 1: $\overrightarrow{AB}=-\hat i+2\hat j+\hat k$.
Step 2: $|\overrightarrow{AB}|=\sqrt{1+4+1}=\sqrt6$.
Answer: (c)""", passage="i23_ab", pattern=LS, theme="Length of a displacement vector")

P("i23_fexp", "Exponential combination", r"""Let $f(x)=Pe^x+Qe^{2x}+Re^{3x}$, where $P,Q,R$ are real numbers. Further $f(0)=6$, $f'(\ln3)=282$ and $\displaystyle\int_0^{\ln2}f(x)\,dx=11$""")
Q(71, r"""What is the value of $Q$?""", ["1", "2", "3", "4"], "B", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 60,
  r"""Step 1: $P+Q+R=6$; $3P+18Q+81R=282$, i.e. $P+6Q+27R=94$; and $P+\dfrac32Q+\dfrac73R=11$.
Step 2: Solving gives $P=1$, $Q=2$, $R=3$.
Answer: (b)""", passage="i23_fexp", pattern=LS, theme="Solving for coefficients from three conditions")
Q(72, r"""What is the value of $R$?""", ["1", "2", "3", "4"], "C", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 30,
  r"""Step 1: From the same system, $P=1$, $Q=2$, $R=3$.
Step 2: Check $f(0)=1+2+3=6$.
Answer: (c)""", passage="i23_fexp", pattern=LS, theme="Coefficient of the cubic exponential")
Q(73, r"""What is $f'(0)$ equal to?""", ["18", "16", "15", "14"], "D", "Differential Calculus > Differentiation > Standard Derivatives and Rules", 30,
  r"""Step 1: $f'(x)=Pe^x+2Qe^{2x}+3Re^{3x}$.
Step 2: $f'(0)=1+4+9=14$.
Answer: (d)""", passage="i23_fexp", pattern=LS, theme="Derivative at zero")

P("i23_de", "A family of curves", r"""Suppose $E$ is the differential equation representing family of curves $y^2=2cx+2c\sqrt c$ where $c$ is a positive parameter.""")
Q(74, r"""What is the order of the differential equation?""", ["1", "2", "3", "4"], "A", "Integral Calculus and Differential Equations > Differential Equations > Order and Degree", 40,
  r"""Step 1: One arbitrary constant $c$ means one differentiation.
Step 2: $2yy'=2c$, so $c=yy'$ and the order is 1.
Answer: (a)""", passage="i23_de", pattern=LS, theme="Order of a formed equation")
Q(75, r"""What is the degree of the differential equation?""", ["2", "3", "4", "Degree does not exist"], "B", "Integral Calculus and Differential Equations > Differential Equations > Order and Degree", 55,
  r"""Step 1: Substituting $c=yy'$: $y^2-2xyy'=2(yy')^{3/2}$.
Step 2: Squaring removes the fractional power: $(y^2-2xyy')^2=4(yy')^3$, whose highest power of $y'$ is 3.
Answer: (b)""", passage="i23_de", pattern=LS, theme="Degree after removing radicals")

P("i23_det", "A determinant with trigonometric entries", r"""Let $f(x)=\begin{vmatrix}\cos x&x&1\\2\sin x&x^2&2x\\\tan x&x&1\end{vmatrix}$""")
Q(76, r"""What is $f(0)$ equal to?""", ["-1", "0", "1", "2"], "B", "Matrices and Determinants > Determinants > Evaluation and Properties", 25,
  r"""Step 1: At $x=0$ the second row is $(0,0,0)$.
Step 2: So $f(0)=0$.
Answer: (b)""", passage="i23_det", pattern=LS, theme="Determinant at zero")
Q(77, r"""What is $\displaystyle\lim_{x\to0}\dfrac{f(x)}x$ equal to?""", ["-1", "0", "1", "2"], "B", "Differential Calculus > Limits and Continuity > Limits", 45,
  r"""Step 1: $R_1-R_3$ gives $f(x)=-x^2(\cos x-\tan x)=x^2(\tan x-\cos x)$.
Step 2: $\dfrac{f(x)}x=x(\tan x-\cos x)\to0$.
Answer: (b)""", passage="i23_det", pattern=LS, theme="Limit of f(x)/x")
Q(78, r"""What is $\displaystyle\lim_{x\to0}\dfrac{f(x)}{x^2}$ equal to?""", ["-1", "0", "1", "2"], "A", "Differential Calculus > Limits and Continuity > Limits", 40,
  r"""Step 1: $\dfrac{f(x)}{x^2}=\tan x-\cos x$.
Step 2: The limit is $0-1=-1$.
Answer: (a)""", passage="i23_det", pattern=LS, theme="Limit of f(x)/x^2")

P("i23_gif", "Greatest integer function in a trigonometric sum", r"""Let $f(x)=\sin[\pi^2]x+\cos[-\pi^2]x$ where $[\cdot]$ is a greatest integer function.""")
Q(79, r"""What is $f\left(\dfrac\pi2\right)$ equal to?""", ["-1", "0", "1", "2"], "B", "Differential Calculus > Limits and Continuity > Continuity", 45,
  r"""Step 1: $[\pi^2]=9$ and $[-\pi^2]=-10$, so $f(x)=\sin9x+\cos10x$.
Step 2: $f\left(\dfrac\pi2\right)=\sin\dfrac{9\pi}2+\cos5\pi=1-1=0$.
Answer: (b)""", passage="i23_gif", pattern=LS, theme="Greatest integer inside a trigonometric argument")
Q(80, r"""What is $f\left(\dfrac\pi4\right)$ equal to?""", [r"$-\dfrac1{\sqrt2}$", "-1", "1", r"$\dfrac1{\sqrt2}$"], "D", "Differential Calculus > Limits and Continuity > Continuity", 45,
  r"""Step 1: $f\left(\dfrac\pi4\right)=\sin\dfrac{9\pi}4+\cos\dfrac{10\pi}4$.
Step 2: $=\sin\dfrac\pi4+\cos\dfrac{5\pi}2=\dfrac1{\sqrt2}+0$.
Answer: (d)""", passage="i23_gif", pattern=LS, theme="Evaluation at pi/4")

P("i23_i12", "Two definite integrals over 0 to pi", r"""Let $I_1=\displaystyle\int_0^\pi\dfrac{x}{1+\cos^2x}\,dx$ and $I_2=\displaystyle\int_0^\pi\dfrac1{1+\sin^2x}\,dx$""")
Q(81, r"""What is the value of $\dfrac{I_1+I_2}{I_1-I_2}$?""", ["1", r"$\pi$", r"$\pi^2$", r"$\dfrac{\pi+1}{\pi-1}$"], "D", "Integral Calculus and Differential Equations > Definite Integrals > Properties of Definite Integrals", 60,
  r"""Step 1: By $x\to\pi-x$, $I_1=\dfrac\pi2\displaystyle\int_0^\pi\dfrac{dx}{1+\cos^2x}=\dfrac\pi2I_2$.
Step 2: So $\dfrac{I_1+I_2}{I_1-I_2}=\dfrac{\pi+2}{\pi-2}\approx4.50$, which matches no option.
Answer: none of the options""", passage="i23_i12", pattern=LS, theme="Ratio from the reflection property")
W(81, "Correct value is (pi+2)/(pi-2) = 4.50; the options 1, pi, pi^2, (pi+1)/(pi-1) do not include it.")
Q(82, r"""What is the value of $8I_1^2$?""", [r"$\pi$", r"$\pi^2$", r"$\pi^3$", r"$\pi^4$"], "D", "Integral Calculus and Differential Equations > Definite Integrals > Properties of Definite Integrals", 60,
  r"""Step 1: $I_2=\dfrac\pi{\sqrt2}$ and $I_1=\dfrac\pi2I_2=\dfrac{\pi^2}{2\sqrt2}$.
Step 2: $8I_1^2=8\cdot\dfrac{\pi^4}8=\pi^4$.
Answer: (d)""", passage="i23_i12", pattern=LS, theme="Square of the first integral")
Q(83, r"""What is the value of $I_2$?""", [r"$\dfrac\pi{\sqrt2}$", r"$\dfrac\pi{2\sqrt2}$", r"$\dfrac{3\pi}{2\sqrt2}$", r"$\dfrac\pi{4\sqrt2}$"], "A", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 55,
  r"""Step 1: With $t=\tan x$, $I_2=2\displaystyle\int_0^\infty\dfrac{dt}{1+2t^2}$.
Step 2: $=2\cdot\dfrac\pi{2\sqrt2}=\dfrac\pi{\sqrt2}$.
Answer: (a)""", passage="i23_i12", pattern=LS, theme="Evaluating the integral of 1/(1+sin^2 x)")

P("i23_xabs", "Integral of |x|/x", r"""Let $I=\displaystyle\int_a^b\dfrac{|x|}x\,dx$, $a<b$""")
Q(84, r"""What is $I$ equal to when $a<0<b$?""", [r"$a+b$", r"$a-b$", r"$b-a$", r"$\dfrac{a+b}2$"], "A", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 35,
  r"""Step 1: $\dfrac{|x|}x=-1$ on $(a,0)$ and $+1$ on $(0,b)$.
Step 2: $I=-(0-a)+b=a+b$.
Answer: (a)""", passage="i23_xabs", pattern=LS, theme="Split at zero")
Q(85, r"""What is $I$ equal to when $a<b<0$?""", [r"$a+b$", r"$a-b$", r"$b-a$", r"$\dfrac{a+b}2$"], "B", "Integral Calculus and Differential Equations > Definite Integrals > Evaluation", 30,
  r"""Step 1: $\dfrac{|x|}x=-1$ throughout.
Step 2: $I=-(b-a)=a-b$.
Answer: (b)""", passage="i23_xabs", pattern=LS, theme="Both limits negative")

P("i23_lnabs", "Absolute value of the natural logarithm", r"""Let $f(x)=|\ln x|$, $x\ne1$""")
Q(86, r"""What is the derivative of $f(x)$ at $x=0.5$?""", ["-2", "-1", "1", "2"], "A", "Differential Calculus > Differentiation > Standard Derivatives and Rules", 30,
  r"""Step 1: For $x<1$, $f(x)=-\ln x$ so $f'(x)=-\dfrac1x$.
Step 2: At $x=0.5$ this is $-2$.
Answer: (a)""", passage="i23_lnabs", pattern=LS, theme="Derivative of |ln x| below 1")
Q(87, r"""What is the derivative of $f(x)$ at $x=2$?""", [r"$-\dfrac12$", "-1", r"$\dfrac12$", "2"], "C", "Differential Calculus > Differentiation > Standard Derivatives and Rules", 25,
  r"""Step 1: For $x>1$, $f(x)=\ln x$ so $f'(x)=\dfrac1x$.
Step 2: At $x=2$ this is $\dfrac12$.
Answer: (c)""", passage="i23_lnabs", pattern=LS, theme="Derivative of |ln x| above 1")
Q(88, r"""What is the derivative of $f\circ f(x)$, where $1<x<2$?""", [r"$\dfrac1{\ln x}$", r"$\dfrac1{x\ln x}$", r"$-\dfrac1{\ln x}$", r"$-\dfrac1{x\ln x}$"], "D", "Differential Calculus > Differentiation > Chain, Implicit and Parametric Differentiation", 50,
  r"""Step 1: For $1<x<2$, $0<\ln x<1$ so $f(f(x))=|\ln(\ln x)|=-\ln(\ln x)$.
Step 2: Its derivative is $-\dfrac1{\ln x}\cdot\dfrac1x=-\dfrac1{x\ln x}$.
Answer: (d)""", passage="i23_lnabs", pattern=LS, theme="Derivative of a composition of |ln x|")

P("i23_pw", "A continuous piecewise function", r"""Let $f(x)=\begin{cases}x+6,&x\le1\\px+q,&1<x<2\\5x,&x\ge2\end{cases}$ and $f(x)$ is continuous""")
Q(89, r"""What is the value of $p$?""", ["2", "3", "4", "5"], "B", "Differential Calculus > Limits and Continuity > Continuity", 45,
  r"""Step 1: Continuity at 1: $p+q=7$. At 2: $2p+q=10$.
Step 2: Subtracting gives $p=3$.
Answer: (b)""", passage="i23_pw", pattern=LS, theme="Matching conditions at the joints")
Q(90, r"""What is the value of $q$?""", ["2", "3", "4", "5"], "C", "Differential Calculus > Limits and Continuity > Continuity", 40,
  r"""Step 1: $p+q=7$ with $p=3$.
Step 2: $q=4$.
Answer: (c)""", passage="i23_pw", pattern=LS, theme="Second joint constant")

Q(91, r"""Consider the following statements:

1. $f(x)=\ln x$ is increasing in $(0,\infty)$

2. $g(x)=e^x+e^{\frac1x}$ is decreasing in $(0,\infty)$

Which of the statements given above is/are correct?""", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", "Differential Calculus > Applications of Derivatives > Increasing and Decreasing Functions", 45,
  r"""Step 1: $f'(x)=\dfrac1x>0$ on $(0,\infty)$, so statement 1 is true.
Step 2: $g'(x)=e^x-\dfrac{e^{1/x}}{x^2}$ is positive for large $x$ (e.g. $x=2$), so $g$ is not decreasing throughout.
Answer: (a)""", pattern=S2, theme="Monotonicity of ln x and e^x + e^(1/x)")

Q(92, r"""What is the derivative of $\sin^2x$ with respect to $\cos^2x$?""", ["-1", "1", r"$\sin2x$", r"$\cos2x$"], "A", "Differential Calculus > Differentiation > Chain, Implicit and Parametric Differentiation", 25,
  r"""Step 1: $\sin^2x=1-\cos^2x$.
Step 2: So $\dfrac{d(\sin^2x)}{d(\cos^2x)}=-1$.
Answer: (a)""", theme="Derivative of one function with respect to another")

Q(93, r"""For what value of $m$ with $m<0$, is the area bounded by the lines $y=x$, $y=mx$ and $x=2$ equal to 3?""", [r"$-\dfrac12$", "-1", r"$-\dfrac32$", "-2"], "A", "Integral Calculus and Differential Equations > Area under Curves > Area between Curves", 45,
  r"""Step 1: The triangle has vertices $(0,0)$, $(2,2)$, $(2,2m)$, with base $2-2m$ on $x=2$ and height 2.
Step 2: Area $=2-2m=3$, so $m=-\dfrac12$.
Answer: (a)""", theme="Area of a triangle between two lines and a vertical line")

Q(94, r"""What is the derivative of $\operatorname{cosec}(x^\circ)$?""", [r"$-\operatorname{cosec}(x^\circ)\cot(x^\circ)$", r"$-\dfrac\pi{180}\operatorname{cosec}(x^\circ)\cot(x^\circ)$", r"$\dfrac\pi{180}\operatorname{cosec}(x^\circ)\cot(x^\circ)$", r"$-\dfrac\pi{180}\operatorname{cosec}(x)\cot(x)$"], "B", "Differential Calculus > Differentiation > Chain, Implicit and Parametric Differentiation", 35,
  r"""Step 1: $x^\circ=\dfrac{\pi x}{180}$ radians.
Step 2: By the chain rule, $\dfrac d{dx}\operatorname{cosec}\left(\dfrac{\pi x}{180}\right)=-\dfrac\pi{180}\operatorname{cosec}(x^\circ)\cot(x^\circ)$.
Answer: (b)""", theme="Derivative with the argument in degrees")

Q(95, r"""A solution of the differential equation $\left(\dfrac{dy}{dx}\right)^2-x\dfrac{dy}{dx}=0$ is""", [r"$y=2x$", r"$y=2x+4$", r"$y=x^2-1$", r"$y=\dfrac{x^2-2}2$"], "D", "Integral Calculus and Differential Equations > Differential Equations > First-order Solutions", 35,
  r"""Step 1: $y'(y'-x)=0$ gives $y'=0$ or $y'=x$.
Step 2: $y'=x$ gives $y=\dfrac{x^2}2+C$; with $C=-1$ this is $\dfrac{x^2-2}2$.
Answer: (d)""", theme="Solution of a factorised first-order equation")

Q(96, r"""If $f(x)=x^2+2$ and $g(x)=2x-3$, then what is $(fg)(1)$ equal to?""", ["3", "1", "-2", "-3"], "D", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 20,
  r"""Step 1: $f(1)=3$ and $g(1)=-1$.
Step 2: $(fg)(1)=-3$.
Answer: (d)""", theme="Product of two functions")

Q(97, r"""What is the range of the function $f(x)=x+|x|$ if the domain is the set of real numbers?""", [r"$(0,\infty)$", r"$[0,\infty)$", r"$(-\infty,\infty)$", r"$[1,\infty)$"], "B", "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 25,
  r"""Step 1: $f(x)=2x$ for $x\ge0$ and $0$ for $x<0$.
Step 2: The range is $[0,\infty)$.
Answer: (b)""", theme="Range of x + |x|")

Q(98, r"""If $f(x)=x(4x^2-3)$, then what is $f(\sin\theta)$ equal to?""", [r"$-\sin3\theta$", r"$-\cos3\theta$", r"$\sin3\theta$", r"$-\sin4\theta$"], "A", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 30,
  r"""Step 1: $f(\sin\theta)=4\sin^3\theta-3\sin\theta$.
Step 2: Since $\sin3\theta=3\sin\theta-4\sin^3\theta$, this equals $-\sin3\theta$.
Answer: (a)""", theme="Triple angle formula")

Q(99, r"""What is $\displaystyle\lim_{x\to5}\dfrac{5-x}{|x-5|}$ equal to?""", ["-1", "0", "1", "Limit does not exist"], "D", "Differential Calculus > Limits and Continuity > Limits", 25,
  r"""Step 1: From the left, $|x-5|=5-x$ and the ratio is $1$.
Step 2: From the right, $|x-5|=x-5$ and the ratio is $-1$. The one-sided limits differ.
Answer: (d)""", theme="Limit with a modulus")

Q(100, r"""What is $\displaystyle\lim_{x\to1}\dfrac{x^9-1}{x^3-1}$ equal to?""", ["-1", "-3", "3", "Limit does not exist"], "C", "Differential Calculus > Limits and Continuity > Limits", 20,
  r"""Step 1: $\dfrac{x^9-1}{x^3-1}=x^6+x^3+1$.
Step 2: At $x=1$ this is 3.
Answer: (c)""", theme="Limit of a ratio of powers")

Q(101, r"""The mean and variance of five observations are 14 and 13.2 respectively. Three of the five observations are 11, 16 and 20. What are the other two observations?""", ["8 and 15", "9 and 14", "10 and 13", "11 and 12"], "C", "Statistics > Measures of Dispersion > Variance and Standard Deviation", 50,
  r"""Step 1: The total is 70, so the other two sum to $70-47=23$.
Step 2: $\sum x^2=5(13.2+196)=1046$, so the other two have squares summing to $1046-777=269$.
Step 3: Then $ab=\dfrac{23^2-269}2=130$, giving 10 and 13.
Answer: (c)""", theme="Missing observations from mean and variance")

Q(102, r"""Let $A$ and $B$ be two independent events such that $P(\bar A)=0.7$, $P(\bar B)=k$, $P(A\cup B)=0.8$. What is the value of $k$?""", [r"$\dfrac57$", r"$\dfrac47$", r"$\dfrac27$", r"$\dfrac17$"], "C", "Probability > Conditional Probability > Conditional Probability and Independence", 45,
  r"""Step 1: $P(A)=0.3$ and $P(B)=1-k$; independence gives $P(A\cup B)=0.3+0.7(1-k)=0.8$.
Step 2: $1-k=\dfrac57$, so $k=\dfrac27$.
Answer: (c)""", theme="Union of independent events")

Q(103, r"""A biased coin with the probability of getting head equal to $\dfrac14$ is tossed five times. What is the probability of getting tail in all the first four tosses followed by head?""", [r"$\dfrac{81}{512}$", r"$\dfrac{81}{1024}$", r"$\dfrac{81}{256}$", r"$\dfrac{27}{1024}$"], "B", "Probability > Classical Probability > Addition and Multiplication Rules", 30,
  r"""Step 1: Independent tosses multiply: $\left(\dfrac34\right)^4\cdot\dfrac14$.
Step 2: $=\dfrac{81}{1024}$.
Answer: (b)""", theme="Specific sequence of biased tosses")

Q(104, r"""A coin is biased so that heads comes up thrice as likely as tails. If four independent tosses of the coin, what is probability of getting exactly three heads?""", [r"$\dfrac{81}{256}$", r"$\dfrac{27}{64}$", r"$\dfrac{27}{256}$", r"$\dfrac9{256}$"], "B", "Probability > Probability Distributions > Binomial Distribution", 40,
  r"""Step 1: $P(H)=\dfrac34$, $P(T)=\dfrac14$.
Step 2: $P=\binom43\left(\dfrac34\right)^3\dfrac14=\dfrac{27}{64}$.
Answer: (b)""", theme="Exactly r heads with a biased coin")

Q(105, r"""Let $X$ and $Y$ be two random variables such that $X+Y=100$. If $X$ follows Binomial distribution with parameters $n=100$ and $p=\dfrac45$, what is the variance of $Y$?""", ["4", "10", "16", "20"], "C", "Probability > Probability Distributions > Binomial Distribution", 35,
  r"""Step 1: $Y=100-X$, so $\mathrm{Var}(Y)=\mathrm{Var}(X)$.
Step 2: $\mathrm{Var}(X)=np(1-p)=100\cdot\dfrac45\cdot\dfrac15=16$.
Answer: (c)""", theme="Variance of 100 minus a binomial variable")

Q(106, r"""If two lines of regression are $x+4y+1=0$ and $4x+9y+7=0$, then what is the value of $x$ when $y=-3$?""", ["-13", "-5", "5", "7"], "C", "Statistics > Correlation > Correlation Coefficient", 55,
  r"""Step 1: Taking $x+4y+1=0$ as $x$ on $y$ gives $r^2=\dfrac{16}9>1$, so it must be the line of $y$ on $x$ instead.
Step 2: Then $4x+9y+7=0$ is $x$ on $y$ (and $r^2=\dfrac9{16}$). At $y=-3$: $4x-27+7=0$, so $x=5$.
Answer: (c)""", theme="Identifying regression lines")

Q(107, r"""The central angles $p$, $q$, $r$ and $s$ (in degrees) of four sectors in a Pie Chart satisfy the relation $9p=3q=2r=6s$. What is the value of $4p-q$?""", ["12", "24", "30", "36"], "D", "Statistics > Data and Graphical Representation > Bar Chart and Pie Chart", 40,
  r"""Step 1: Let each product be $k$: $p=\dfrac k9,\ q=\dfrac k3,\ r=\dfrac k2,\ s=\dfrac k6$; their sum $\dfrac{20k}{18}=360$ gives $k=324$.
Step 2: $p=36$, $q=108$, so $4p-q=36$.
Answer: (d)""", theme="Central angles of a pie chart")

Q(108, r"""The observations 4, 1, 4, 3, 6, 2, 1, 3, 4, 5, 1, 6 are outputs of 12 dice thrown simultaneously. If $m$ and $M$ are means of lowest 8 observations and highest 4 observations respectively, then what is $(2m+M)$ equal to?""", ["10", "12", "17", "21"], "A", "Statistics > Measures of Central Tendency > Mean", 35,
  r"""Step 1: Sorted: 1,1,1,2,3,3,4,4,4,5,6,6.
Step 2: $m=\dfrac{19}8$ (lowest eight) and $M=\dfrac{21}4$ (highest four).
Step 3: $2m+M=\dfrac{19}4+\dfrac{21}4=10$.
Answer: (a)""", theme="Means of lowest and highest groups")

Q(109, r"""A bivariate data set contains only two points $(-1,1)$ and $(3,2)$. What will be the line of regression of $y$ on $x$?""", [r"$x-4y+5=0$", r"$3x+2y-1=0$", r"$x+4y+1=0$", r"$5x-4y+1=0$"], "A", "Statistics > Correlation > Correlation Coefficient", 35,
  r"""Step 1: With two points the regression line is the line through them: slope $\dfrac{2-1}{3+1}=\dfrac14$.
Step 2: $y-1=\dfrac{x+1}4$, i.e. $x-4y+5=0$.
Answer: (a)""", theme="Regression line through two points")

Q(110, r"""A die is thrown 10 times and obtained the following outputs:

1, 2, 1, 1, 2, 1, 4, 6, 5, 4

What will be the mode of data so obtained?""", ["6", "4", "2", "1"], "D", "Statistics > Measures of Central Tendency > Mode", 15,
  r"""Step 1: 1 occurs four times, 2 and 4 twice each, 5 and 6 once.
Step 2: The mode is 1.
Answer: (d)""", theme="Mode of raw data")

Q(111, r"""Consider the following frequency distribution:

| $x$ | 1 | 2 | 3 | 5 |
|---|---|---|---|---|
| $f$ | 4 | 6 | 9 | 7 |

What is the value of median of the distribution?""", ["1", "2", "3", "3.5"], "C", "Statistics > Measures of Central Tendency > Median", 30,
  r"""Step 1: $N=26$; the cumulative frequencies are 4, 10, 19, 26.
Step 2: The 13th and 14th observations are both 3, so the median is 3.
Answer: (c)""", theme="Median of a discrete frequency table")

Q(112, r"""For data $-1, 1, 4, 3, 8, 12, 17, 19, 9, 11$; if $M$ is the median of first 5 observations and $N$ is the median of last five observations, then what is the value of $4M-N$?""", ["7", "4", "1", "0"], "D", "Statistics > Measures of Central Tendency > Median", 35,
  r"""Step 1: First five sorted: $-1,1,3,4,8$ so $M=3$.
Step 2: Last five sorted: $9,11,12,17,19$ so $N=12$.
Step 3: $4M-N=0$.
Answer: (d)""", theme="Medians of two halves of a data set")

Q(113, r"""Let $P$, $Q$, $R$ represent mean, median and mode. If for some distribution $5P=4Q=\dfrac R2$, then what is $\dfrac{P+Q}{2P+0.7R}$ equal to?""", [r"$\dfrac1{12}$", r"$\dfrac17$", r"$\dfrac29$", r"$\dfrac14$"], "D", "Statistics > Measures of Central Tendency > Mode", 45,
  r"""Step 1: Let $5P=4Q=\dfrac R2=k$: $P=\dfrac k5$, $Q=\dfrac k4$, $R=2k$.
Step 2: $\dfrac{P+Q}{2P+0.7R}=\dfrac{0.45k}{0.4k+1.4k}=\dfrac14$.
Answer: (d)""", theme="Ratio from proportional mean, median and mode")

Q(114, r"""If $G$ is the geometric mean of numbers $1,2,2^2,2^3,\dots,2^{n-1}$, then what is the value of $1+2\log_2G$?""", ["1", "4", "$n-1$", "$n$"], "D", "Statistics > Measures of Central Tendency > Mean", 40,
  r"""Step 1: $G=2^{\frac{0+1+\dots+(n-1)}n}=2^{\frac{n-1}2}$.
Step 2: $\log_2G=\dfrac{n-1}2$, so $1+2\log_2G=n$.
Answer: (d)""", theme="Geometric mean of powers of 2")

Q(115, r"""If $H$ is the harmonic mean of numbers $1,2,2^2,2^3,\dots,2^{n-1}$, then what is $n/H$ equal to?""", [r"$2-\dfrac1{2^{n+1}}$", r"$2-\dfrac1{2^{n-1}}$", r"$2+\dfrac1{2^{n-1}}$", r"$2-\dfrac1{2^n}$"], "B", "Statistics > Measures of Central Tendency > Mean", 40,
  r"""Step 1: $\dfrac nH=\sum\dfrac1{x_i}=1+\dfrac12+\dots+\dfrac1{2^{n-1}}$.
Step 2: This geometric sum is $2-\dfrac1{2^{n-1}}$.
Answer: (b)""", theme="Harmonic mean of powers of 2")

Q(116, r"""Let $P$ be the median, $Q$ be the mean and $R$ be the mode of observations $x_1,x_2,x_3,\dots x_n$. Let $S=\sum_{i=1}^n(2x_i-a)^2$. $S$ takes minimum value, when $a$ is equal to""", ["$P$", r"$\dfrac Q2$", "$2Q$", "$R$"], "C", "Statistics > Measures of Central Tendency > Mean", 45,
  r"""Step 1: $S=\sum(2x_i-a)^2$ is a quadratic in $a$, least when $a$ is the mean of $2x_i$.
Step 2: That is $a=2\bar x=2Q$.
Answer: (c)""", theme="Minimising a sum of squares around a")

Q(117, r"""One bag contains 3 white and 2 black balls, another bag contains 2 white and 3 black balls. Two balls are drawn from the first bag and put it into the second bag and then a ball is drawn from the second bag. What is the probability that it is white?""", [r"$\dfrac67$", r"$\dfrac{33}{70}$", r"$\dfrac3{10}$", r"$\dfrac1{70}$"], "B", "Probability > Conditional Probability > Bayes' Theorem", 55,
  r"""Step 1: Two balls from the first bag are WW, WB or BB with probabilities $\dfrac3{10},\dfrac6{10},\dfrac1{10}$.
Step 2: The second bag then has white fractions $\dfrac47,\dfrac37,\dfrac27$, giving $P=\dfrac{12+18+2}{70}=\dfrac{32}{70}=\dfrac{16}{35}$.
Step 3: This is not an option; $\dfrac{33}{70}$ is the nearest.
Answer: none exactly (nearest (b))""", theme="Transfer of balls between bags")
W(117, "Correct probability is 32/70 = 16/35; no option matches (33/70 is the nearest).")

Q(118, r"""Three dice are thrown. What is the probability that each face shows only multiples of 3?""", [r"$\dfrac19$", r"$\dfrac1{18}$", r"$\dfrac1{27}$", r"$\dfrac13$"], "C", "Probability > Classical Probability > Events and Sample Space", 25,
  r"""Step 1: Multiples of 3 on a die are 3 and 6, probability $\dfrac13$ each.
Step 2: $\left(\dfrac13\right)^3=\dfrac1{27}$.
Answer: (c)""", theme="Multiples of 3 on three dice")

Q(119, r"""What is the probability that the month of December has 5 Sundays?""", ["1", r"$\dfrac14$", r"$\dfrac37$", r"$\dfrac27$"], "C", "Probability > Classical Probability > Events and Sample Space", 30,
  r"""Step 1: December has 31 days, i.e. 4 weeks plus 3 extra days (the same weekdays as 1, 2, 3 December).
Step 2: Five Sundays occur if 1 December is a Sunday, Saturday or Friday, so $P=\dfrac37$.
Answer: (c)""", theme="Five Sundays in a 31-day month")

Q(120, r"""A natural number $n$ is chosen from the first 50 natural numbers. What is the probability that $n+\dfrac{50}n<50$?""", [r"$\dfrac{23}{25}$", r"$\dfrac{47}{50}$", r"$\dfrac{24}{25}$", r"$\dfrac{49}{50}$"], "B", "Probability > Classical Probability > Events and Sample Space", 45,
  r"""Step 1: $n+\dfrac{50}n<50$ means $n^2-50n+50<0$, i.e. $25-\sqrt{575}<n<25+\sqrt{575}$, about $1.02<n<48.98$.
Step 2: So $n=2,\dots,48$, which is 47 values out of 50.
Answer: (b)""", theme="Probability from an inequality in n")

# Keys for a second look against the UPSC key
F(23, "Reading of 'sufficient to find alpha': statement 1 leaves alpha = +/-1, so only statement 2 is sufficient")
F(58, "Key counts the focus (point 1) as lying on the latus rectum; the chord through the focus includes it")
F(63, "k = 4 or 52 satisfy the angle condition; only 4 is an option")
F(75, "Degree taken after squaring to remove the (yy')^(3/2) term, giving 3")
F(106, "Regression lines identified by requiring r^2 <= 1; x on y is 4x+9y+7=0")
F(113, "Ratio is taken from the given proportions alone; they are not consistent with the empirical mode = 3 median - 2 mean")
