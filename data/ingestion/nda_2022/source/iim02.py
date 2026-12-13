from qfmt import Q, P, F, W

# NDA II 2022 Mathematics, Set A (DFRG-S-MTH), English pages, Q37-71
S2 = "2-Statement Combination"
LS = "Linked Item Set"
CODE = "\n\nSelect the correct answer using the code given below:"
WHICH = "\n\nWhich of the statements given above is/are correct?"
STD4 = ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"]
SYM = "Matrices and Determinants > Matrices > Transpose, Symmetric and Skew-symmetric"
DET = "Matrices and Determinants > Determinants > Evaluation and Properties"
HND = "Trigonometry > Heights and Distances > Angles of Elevation and Depression"
SCR = "Trigonometry > Properties of Triangles > Sine and Cosine Rules"
STA = "Trigonometry > Trigonometric Ratios and Identities > Standard Angles and Allied Angles"
CMA = "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles"
IDS = "Trigonometry > Trigonometric Ratios and Identities > Identities and Simplification"
SLE = "Analytical Geometry > Straight Lines > Slope and Equations of a Line"
D3S = "Analytical Geometry > Three-dimensional Geometry > Distance and Angle in Space"
VBP = "Vector Algebra > Vectors > Basics and Position Vectors"
VDP = "Vector Algebra > Vectors > Scalar (Dot) Product"

P("ii22_sk", "Symmetric and skew-symmetric parts of a matrix", r"""Let $A=\begin{pmatrix}0&\sin^2\theta&\cos^2\theta\\\cos^2\theta&0&\sin^2\theta\\\sin^2\theta&\cos^2\theta&0\end{pmatrix}$ and $A=P+Q$ where $P$ is symmetric matrix and $Q$ is skew-symmetric matrix.""")
Q(37, r"""What is $P$ equal to?""",
  [r"$\begin{pmatrix}0&1/2&1/2\\1/2&0&1/2\\1/2&1/2&0\end{pmatrix}$", r"$\begin{pmatrix}0&1&1\\1&0&1\\1&1&0\end{pmatrix}$",
   r"$\cos2\theta\begin{pmatrix}0&-1&1\\1&0&-1\\-1&1&0\end{pmatrix}$", r"$\cos2\theta\begin{pmatrix}0&-1/2&1/2\\1/2&0&-1/2\\-1/2&1/2&0\end{pmatrix}$"], "A", SYM, 35,
  r"""Step 1: The symmetric part is $P=\tfrac12(A+A^T)$.
Step 2: Each off-diagonal pair adds to $\sin^2\theta+\cos^2\theta=1$, so every off-diagonal entry of $P$ is $\tfrac12$ and the diagonal is 0.
Answer: (a)""", passage="ii22_sk", pattern=LS, theme="Symmetric part of a matrix")
Q(38, r"""What is $Q$ equal to?""",
  [r"$\begin{pmatrix}0&1/2&1/2\\1/2&0&1/2\\1/2&1/2&0\end{pmatrix}$", r"$\begin{pmatrix}0&1&1\\1&0&1\\1&1&0\end{pmatrix}$",
   r"$\cos2\theta\begin{pmatrix}0&-1&1\\1&0&-1\\-1&1&0\end{pmatrix}$", r"$\cos2\theta\begin{pmatrix}0&-1/2&1/2\\1/2&0&-1/2\\-1/2&1/2&0\end{pmatrix}$"], "D", SYM, 40,
  r"""Step 1: The skew-symmetric part is $Q=\tfrac12(A-A^T)$.
Step 2: Its $(1,2)$ entry is $\tfrac12(\sin^2\theta-\cos^2\theta)=-\tfrac12\cos2\theta$, its $(1,3)$ entry is $+\tfrac12\cos2\theta$ and its $(2,3)$ entry is $-\tfrac12\cos2\theta$, which is option (d).
Answer: (d)""", passage="ii22_sk", pattern=LS, theme="Skew-symmetric part of a matrix")
Q(39, r"""What is the minimum value of determinant of $A$?""", [r"$\dfrac14$", r"$\dfrac12$", r"$\dfrac34$", "1"], "A", DET, 50,
  r"""Step 1: With $a=\sin^2\theta$, $b=\cos^2\theta$, $|A|=a^3+b^3=\sin^6\theta+\cos^6\theta$.
Step 2: This equals $1-3\sin^2\theta\cos^2\theta=1-\tfrac34\sin^22\theta$, whose minimum is $\tfrac14$.
Answer: (a)""", passage="ii22_sk", pattern=LS, theme="Minimum of sin^6 + cos^6")

P("ii22_tp", "Triangular plot with a lamp post", r"""$ABC$ is a triangular plot with $AB=16$ m, $BC=10$ m and $CA=10$ m. A lamp post is situated at the middle point of the side $AB$. The lamp post subtends an angle $45^\circ$ at the vertex $B$.""")
Q(40, r"""What is the height of the lamp post?""", ["6 m", "7 m", "8 m", "9 m"], "C", HND, 25,
  r"""Step 1: The post stands at the midpoint of $AB$, so its distance from $B$ is 8 m.
Step 2: With an angle of $45^\circ$ at $B$, height $=8\tan45^\circ=8$ m.
Answer: (c)""", passage="ii22_tp", pattern=LS, theme="Height from an angle of elevation of 45 degrees")
Q(41, r"""What is $\dfrac{AB}{\sin C}$ equal to?""", ["17 m", r"$\dfrac{50}{3}$ m", r"$\dfrac{40}{3}$ m", "16 m"], "B", SCR, 40,
  r"""Step 1: $\cos C=\dfrac{10^2+10^2-16^2}{2\cdot10\cdot10}=-\dfrac{7}{25}$, so $\sin C=\dfrac{24}{25}$.
Step 2: $\dfrac{AB}{\sin C}=\dfrac{16}{24/25}=\dfrac{50}{3}$ m.
Answer: (b)""", passage="ii22_tp", pattern=LS, theme="Circumdiameter from the sine rule")
Q(42, r"""What is $\cos A+\cos B+\cos C$ equal to?""", ["1", r"$\dfrac{41}{25}$", r"$\dfrac{37}{25}$", r"$\dfrac{33}{25}$"], "D", SCR, 40,
  r"""Step 1: The triangle is isosceles with $CA=CB$, so $\cos A=\cos B=\dfrac{8}{10}=\dfrac45$.
Step 2: $\cos C=-\dfrac7{25}$, so the sum is $\dfrac85-\dfrac7{25}=\dfrac{33}{25}$.
Answer: (d)""", passage="ii22_tp", pattern=LS, theme="Sum of cosines of the angles of a triangle")

P("ii22_tw", "Leaning tower observed from two points", r"""There are two points $P$ and $Q$ due south of a leaning tower, which leans towards north. $P$ is at a distance $x$ and $Q$ is at a distance $y$ from the foot of the tower $(x>y)$. The angles of elevation of the top of the tower from $P$ and $Q$ are $15^\circ$ and $75^\circ$ respectively.""")
Q(43, r"""At what height is the top of the tower above the ground level?""", [r"$\dfrac{x-y}{2\sqrt3}$", r"$\dfrac{x-y}{4\sqrt3}$", r"$\dfrac{x-y}{4}$", r"$\dfrac{x-y}{2}$"], "A", HND, 55,
  r"""Step 1: Let the top be at height $h$ and $d$ north of the foot. Then $x+d=h\cot15^\circ=h(2+\sqrt3)$ and $y+d=h\cot75^\circ=h(2-\sqrt3)$.
Step 2: Subtracting, $x-y=2\sqrt3\,h$, so $h=\dfrac{x-y}{2\sqrt3}$.
Answer: (a)""", passage="ii22_tw", pattern=LS, theme="Height of a leaning tower from two elevations")
Q(44, r"""If $\theta$ is the inclination of the tower to the horizontal, then what is $\cot\theta$ equal to?""",
  [r"$2+\dfrac{\sqrt3(x-y)}{x+y}$", r"$2-\dfrac{\sqrt3(x-y)}{x+y}$", r"$2+\dfrac{\sqrt3(x+y)}{x-y}$", r"$2-\dfrac{\sqrt3(x+y)}{x-y}$"], "D", HND, 60,
  r"""Step 1: Adding the two relations gives $x+y+2d=4h$, so $d=2h-\dfrac{x+y}{2}$.
Step 2: $\cot\theta=\dfrac dh=2-\dfrac{x+y}{2h}=2-\dfrac{\sqrt3(x+y)}{x-y}$ using $h=\dfrac{x-y}{2\sqrt3}$.
Answer: (d)""", passage="ii22_tw", pattern=LS, theme="Inclination of a leaning tower")
Q(45, r"""What is the length of the tower?""",
  [r"$\dfrac{x-y}{2\sqrt3}\sqrt{1+\left\{2+\dfrac{\sqrt3(x+y)}{x-y}\right\}^2}$", r"$\dfrac{x-y}{2\sqrt3}\sqrt{1+\left\{2-\dfrac{\sqrt3(x+y)}{x-y}\right\}^2}$",
   r"$\dfrac{x-y}{4\sqrt3}\sqrt{1+\left\{2+\dfrac{\sqrt3(x+y)}{x-y}\right\}^2}$", r"$\dfrac{x-y}{4\sqrt3}\sqrt{1+\left\{2-\dfrac{\sqrt3(x+y)}{x-y}\right\}^2}$"], "B", HND, 60,
  r"""Step 1: Length $=\dfrac{h}{\sin\theta}=h\sqrt{1+\cot^2\theta}$.
Step 2: Substituting $h=\dfrac{x-y}{2\sqrt3}$ and $\cot\theta=2-\dfrac{\sqrt3(x+y)}{x-y}$ gives option (b).
Answer: (b)""", passage="ii22_tw", pattern=LS, theme="Length of a leaning tower")

Q(46, r"""What is the value of $\operatorname{cosec}\left(-\dfrac{73\pi}{3}\right)$?""", [r"$\dfrac{2}{\sqrt3}$", r"$-\dfrac{2}{\sqrt3}$", "2", "-2"], "B", STA, 30,
  r"""Step 1: $\operatorname{cosec}(-\theta)=-\operatorname{cosec}\theta$ and $\dfrac{73\pi}3=24\pi+\dfrac\pi3$.
Step 2: So the value is $-\operatorname{cosec}\dfrac\pi3=-\dfrac2{\sqrt3}$.
Answer: (b)""", theme="Cosecant of a large negative angle")
Q(47, r"""What is the value of $\cos\left(\dfrac{5\pi}{17}\right)+\cos\left(\dfrac{7\pi}{17}\right)+2\cos\left(\dfrac{11\pi}{17}\right)\cos\left(\dfrac{\pi}{17}\right)$?""",
  ["0", "1", r"$4\cos\left(\dfrac{6\pi}{17}\right)\cos\left(\dfrac{\pi}{17}\right)$", r"$4\cos\left(\dfrac{11\pi}{17}\right)\cos\left(\dfrac{\pi}{17}\right)$"], "A", CMA, 45,
  r"""Step 1: $2\cos\frac{11\pi}{17}\cos\frac{\pi}{17}=\cos\frac{12\pi}{17}+\cos\frac{10\pi}{17}$.
Step 2: $\cos\frac{12\pi}{17}=-\cos\frac{5\pi}{17}$ and $\cos\frac{10\pi}{17}=-\cos\frac{7\pi}{17}$, so the four terms cancel to 0.
Answer: (a)""", theme="Product-to-sum with supplementary angles")
Q(48, r"""What is the value of $\tan\left(\dfrac{3\pi}{8}\right)$?""", [r"$\sqrt2-1$", r"$\sqrt2+1$", r"$1-\sqrt2$", r"$-\left(\sqrt2+1\right)$"], "B", CMA, 25,
  r"""Step 1: $\tan\dfrac{3\pi}{8}=\tan67.5^\circ=\cot22.5^\circ$.
Step 2: $\tan22.5^\circ=\sqrt2-1$, so $\cot22.5^\circ=\sqrt2+1$.
Answer: (b)""", theme="Tangent of 67.5 degrees")
Q(49, r"""What is $\tan^{-1}\cot\left(\operatorname{cosec}^{-1}2\right)$ equal to?""", [r"$\dfrac\pi8$", r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$"], "D",
  "Trigonometry > Inverse Trigonometric Functions > Principal Values", 30,
  r"""Step 1: $\operatorname{cosec}^{-1}2=\dfrac\pi6$ and $\cot\dfrac\pi6=\sqrt3$.
Step 2: $\tan^{-1}\sqrt3=\dfrac\pi3$.
Answer: (d)""", theme="Nested inverse trigonometric values")
Q(50, r"""In a triangle $ABC$, $a=4$, $b=3$, $c=2$. What is $\cos3C$ equal to?""", [r"$\dfrac7{128}$", r"$\dfrac{11}{128}$", r"$\dfrac7{64}$", r"$\dfrac{11}{64}$"], "A", SCR, 50,
  r"""Step 1: $\cos C=\dfrac{a^2+b^2-c^2}{2ab}=\dfrac{16+9-4}{24}=\dfrac78$.
Step 2: $\cos3C=4\cos^3C-3\cos C=4\cdot\dfrac{343}{512}-\dfrac{21}{8}=\dfrac{343-336}{128}=\dfrac7{128}$.
Answer: (a)""", theme="Triple angle from the cosine rule")
Q(51, r"""What is $\cos36^\circ-\cos72^\circ$ equal to?""", [r"$\dfrac{\sqrt5}2$", r"$-\dfrac{\sqrt5}2$", r"$\dfrac12$", r"$-\dfrac12$"], "C", CMA, 35,
  r"""Step 1: $\cos36^\circ=\dfrac{\sqrt5+1}4$ and $\cos72^\circ=\dfrac{\sqrt5-1}4$.
Step 2: The difference is $\dfrac24=\dfrac12$.
Answer: (c)""", theme="Cosines of 36 and 72 degrees")
Q(52, r"""If $\sec x=\dfrac{25}{24}$ and $x$ lies in the fourth quadrant, then what is the value of $\tan x+\sin x$?""",
  [r"$-\dfrac{625}{168}$", r"$-\dfrac{343}{600}$", r"$\dfrac{625}{168}$", r"$\dfrac{343}{600}$"], "B", IDS, 30,
  r"""Step 1: $\cos x=\dfrac{24}{25}$; in the fourth quadrant $\sin x=-\dfrac7{25}$ and $\tan x=-\dfrac7{24}$.
Step 2: $\tan x+\sin x=-\dfrac7{24}-\dfrac7{25}=-\dfrac{343}{600}$.
Answer: (b)""", theme="Ratios from the secant in the fourth quadrant")
Q(53, r"""What is the value of $\tan^2165^\circ+\cot^2165^\circ$?""", ["7", "14", r"$4\sqrt3$", r"$8\sqrt3$"], "B", STA, 35,
  r"""Step 1: $\tan165^\circ=-\tan15^\circ=-(2-\sqrt3)$, so $\tan^2165^\circ=(2-\sqrt3)^2$ and $\cot^2165^\circ=(2+\sqrt3)^2$.
Step 2: The sum is $(7-4\sqrt3)+(7+4\sqrt3)=14$.
Answer: (b)""", theme="Squares of tan and cot of 165 degrees")
Q(54, r"""What is the value of $\sin\left(2n\pi+\dfrac{5\pi}{6}\right)\sin\left(2n\pi-\dfrac{5\pi}{6}\right)$, where $n\in Z$?""", [r"$-\dfrac14$", r"$-\dfrac34$", r"$\dfrac14$", r"$\dfrac34$"], "A", STA, 25,
  r"""Step 1: The factors are $\sin\frac{5\pi}6=\frac12$ and $\sin\left(-\frac{5\pi}6\right)=-\frac12$.
Step 2: The product is $-\dfrac14$.
Answer: (a)""", theme="Product of sines of allied angles")

Q(55, r"""If $1+2(\sin x+\cos x)(\sin x-\cos x)=0$ where $0<x<360^\circ$, then how many values does $x$ take?""",
  ["Only one value", "Only two values", "Only three values", "Four values"], "D",
  "Trigonometry > Trigonometric Equations > Number of Solutions in an Interval", 35,
  r"""Step 1: $(\sin x+\cos x)(\sin x-\cos x)=-\cos2x$, so the equation is $1-2\cos2x=0$, i.e. $\cos2x=\tfrac12$.
Step 2: $2x=60^\circ,300^\circ,420^\circ,660^\circ$ in $(0^\circ,720^\circ)$, so $x=30^\circ,150^\circ,210^\circ,330^\circ$: four values.
Answer: (d)""", theme="Number of roots of cos 2x = 1/2")
Q(56, r"""Consider the following statements in respect of the line passing through origin and inclining at an angle of $75^\circ$ with the positive direction of $x$-axis:

1. The line passes through the point $\left(1,\dfrac{1}{2-\sqrt3}\right)$.

2. The line entirely lies in first and third quadrants.""" + WHICH, STD4, "C", SLE, 35,
  r"""Step 1: The line is $y=x\tan75^\circ=(2+\sqrt3)x$, and $\dfrac1{2-\sqrt3}=2+\sqrt3$, so $(1,\frac1{2-\sqrt3})$ lies on it (1 true).
Step 2: The slope is positive and the line passes through the origin, so it lies in the first and third quadrants (2 true).
Answer: (c)""", pattern=S2, theme="Line through the origin at 75 degrees")
Q(57, r"""If $P(3,4)$ is the mid-point of a line segment between the axes, then what is the equation of the line?""",
  [r"$3x+4y-25=0$", r"$4x+3y-24=0$", r"$4x-3y=0$", r"$3x-4y+7=0$"], "B", SLE, 25,
  r"""Step 1: The intercepts are $2\cdot3=6$ on the $x$-axis and $2\cdot4=8$ on the $y$-axis.
Step 2: The line is $\dfrac x6+\dfrac y8=1$, i.e. $4x+3y-24=0$.
Answer: (b)""", theme="Line from the midpoint of its axis intercepts")
Q(58, r"""The base $AB$ of an equilateral triangle $ABC$ with side 8 cm lies along the $y$-axis such that the mid-point of $AB$ is at the origin and $B$ lies above the origin. What is the equation of line passing through $(8,0)$ and parallel to the side $AC$?""",
  [r"$x-\sqrt3y-8=0$", r"$x+\sqrt3y-8=0$", r"$\sqrt3x+y-8\sqrt3=0$", r"$\sqrt3x-y-8\sqrt3=0$"], "A", SLE, 45,
  r"""Step 1: $A=(0,-4)$ and $B=(0,4)$; the third vertex is $C=(4\sqrt3,0)$ when $C$ lies to the right of the $y$-axis.
Step 2: Then $AC$ has slope $\dfrac4{4\sqrt3}=\dfrac1{\sqrt3}$ and the parallel line through $(8,0)$ is $x-\sqrt3y-8=0$.
Answer: (a), taking $C$ on the positive $x$ side.""", theme="Line parallel to a side of an equilateral triangle")
W(58, "The side of the y-axis on which C lies is not stated. C on the right gives (a); C on the left gives (b) x + sqrt3 y - 8 = 0. Proposed fix: add 'and C lies to the right of the y-axis'.")
Q(59, r"""The centre of the circle passing through origin and making positive intercepts 4 and 6 on the coordinate axes, lies on the line""",
  [r"$2x-y+1=0$", r"$3x-2y-1=0$", r"$3x-4y+6=0$", r"$2x+3y-26=0$"], "C", "Analytical Geometry > Circles > Equation and Parameters", 35,
  r"""Step 1: The circle passes through $(0,0)$, $(4,0)$ and $(0,6)$, so its centre is $(2,3)$.
Step 2: Only $3x-4y+6=0$ is satisfied: $6-12+6=0$.
Answer: (c)""", theme="Centre of a circle from axis intercepts")
Q(60, r"""The centre of an ellipse is at $(0,0)$, major axis is on the $y$-axis. If the ellipse passes through $(3,2)$ and $(1,6)$, then what is its eccentricity?""",
  [r"$\dfrac{\sqrt3}2$", r"$\sqrt3$", r"$\dfrac{\sqrt5}2$", r"$\sqrt5$"], "A", "Analytical Geometry > Conic Sections > Ellipse", 50,
  r"""Step 1: Write $\dfrac{x^2}{b^2}+\dfrac{y^2}{a^2}=1$ with $a>b$. The points give $\dfrac9{b^2}+\dfrac4{a^2}=1$ and $\dfrac1{b^2}+\dfrac{36}{a^2}=1$, so $a^2=40$, $b^2=10$.
Step 2: $e^2=1-\dfrac{b^2}{a^2}=\dfrac34$, so $e=\dfrac{\sqrt3}2$.
Answer: (a)""", theme="Eccentricity of an ellipse from two points")
Q(61, r"""An equilateral triangle is inscribed in a parabola $x^2=\sqrt3y$ where one vertex of the triangle is at the vertex of the parabola. If $p$ is the length of side of the triangle and $q$ is the length of the latus rectum, then which one of the following is correct?""",
  [r"$p=q$", r"$p=\sqrt3q$", r"$p=2\sqrt3q$", r"$2\sqrt3p=q$"], "C", "Analytical Geometry > Conic Sections > Parabola", 55,
  r"""Step 1: The other vertices lie symmetrically with the sides at $30^\circ$ to the axis, so $x=\dfrac y{\sqrt3}$; substituting in $x^2=\sqrt3y$ gives $y=3\sqrt3$, $x=3$.
Step 2: The side is $p=\sqrt{9+27}=6$ and the latus rectum is $q=\sqrt3$, so $p=2\sqrt3\,q$.
Answer: (c)""", theme="Equilateral triangle inscribed in a parabola")
Q(62, r"""Consider the points $A(2,4,6)$, $B(-2,-4,-2)$, $C(4,6,4)$ and $D(8,14,12)$. Which of the following statements is/are correct?

1. The points are the vertices of a rectangle $ABCD$.

2. The mid-point of $AC$ is the same as that of $BD$.""" + CODE, STD4, "B", D3S, 45,
  r"""Step 1: The midpoint of $AC$ is $(3,5,5)$ and that of $BD$ is $(3,5,5)$, so statement 2 is true.
Step 2: $\overrightarrow{AB}\cdot\overrightarrow{BC}=(-4,-8,-8)\cdot(6,10,6)=-152\ne0$, so the adjacent sides are not perpendicular and $ABCD$ is a parallelogram, not a rectangle (1 false).
Answer: (b)""", pattern=S2, theme="Parallelogram versus rectangle in space")
Q(63, r"""Consider the equation of a sphere $x^2+y^2+z^2-4x-6y-8z-16=0$. Which of the following statements is/are correct?

1. $z$-axis is tangent to the sphere.

2. The centre of the sphere lies on the plane $x+y+z-9=0$.""" + CODE, STD4, "B", D3S, 45,
  r"""Step 1: The centre is $(2,3,4)$ and the radius is $\sqrt{4+9+16+16}=3\sqrt5$. The distance from the centre to the $z$-axis is $\sqrt{4+9}=\sqrt{13}\ne3\sqrt5$, so the $z$-axis is not tangent (1 false).
Step 2: $2+3+4-9=0$, so the centre lies on the plane (2 true).
Answer: (b)""", pattern=S2, theme="Tangency and centre of a sphere")
Q(64, r"""A plane cuts intercepts 2, 2, 1 on the coordinate axes. What are the direction cosines of the normal to the plane?""",
  [r"$\langle2/3,2/3,1/3\rangle$", r"$\langle1/3,2/3,2/3\rangle$", r"$\left\langle\dfrac1{\sqrt6},\dfrac1{\sqrt6},\dfrac2{\sqrt6}\right\rangle$", r"$\left\langle\dfrac2{\sqrt6},\dfrac1{\sqrt6},\dfrac1{\sqrt6}\right\rangle$"], "C",
  "Analytical Geometry > Three-dimensional Geometry > Equation of a Plane", 35,
  r"""Step 1: The plane is $\dfrac x2+\dfrac y2+\dfrac z1=1$, i.e. $x+y+2z=2$, with normal $(1,1,2)$.
Step 2: Dividing by $\sqrt{1+1+4}=\sqrt6$, the direction cosines are $\left\langle\frac1{\sqrt6},\frac1{\sqrt6},\frac2{\sqrt6}\right\rangle$.
Answer: (c)""", theme="Direction cosines of a plane's normal from intercepts")
Q(65, r"""Consider the following statements:

1. The direction ratios of $y$-axis can be $\langle0,4,0\rangle$.

2. The direction ratios of a line perpendicular to $z$-axis can be $\langle5,6,0\rangle$.""" + WHICH, STD4, "C",
  "Analytical Geometry > Three-dimensional Geometry > Direction Cosines and Direction Ratios", 25,
  r"""Step 1: The $y$-axis has direction cosines $\langle0,1,0\rangle$, so ratios $\langle0,4,0\rangle$ are valid (1 true).
Step 2: A line perpendicular to the $z$-axis has direction ratios $\langle a,b,c\rangle$ with $c=0$, so $\langle5,6,0\rangle$ is valid (2 true).
Answer: (c)""", pattern=S2, theme="Direction ratios of axes and perpendiculars")

Q(66, r"""$PQRS$ is a parallelogram. If $\overrightarrow{PR}=\vec a$ and $\overrightarrow{QS}=\vec b$, then what is $\overrightarrow{PQ}$ equal to?""",
  [r"$\vec a+\vec b$", r"$\vec a-\vec b$", r"$\dfrac{\vec a+\vec b}2$", r"$\dfrac{\vec a-\vec b}2$"], "D", VBP, 35,
  r"""Step 1: $\overrightarrow{PR}=\overrightarrow{PQ}+\overrightarrow{QR}$ and $\overrightarrow{QS}=\overrightarrow{QR}+\overrightarrow{RS}=\overrightarrow{QR}-\overrightarrow{PQ}$ because $\overrightarrow{RS}=-\overrightarrow{PQ}$.
Step 2: Subtracting, $\vec a-\vec b=2\overrightarrow{PQ}$, so $\overrightarrow{PQ}=\dfrac{\vec a-\vec b}2$.
Answer: (d)""", theme="Side of a parallelogram from its diagonals")
Q(67, r"""Let $\vec a$ and $\vec b$ are two unit vectors such that $\vec a+2\vec b$ and $5\vec a-4\vec b$ are perpendicular. What is the angle between $\vec a$ and $\vec b$?""",
  [r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$", r"$\dfrac\pi2$"], "C", VDP, 35,
  r"""Step 1: $(\vec a+2\vec b)\cdot(5\vec a-4\vec b)=5-4\vec a\cdot\vec b+10\vec a\cdot\vec b-8=0$, so $\vec a\cdot\vec b=\tfrac12$.
Step 2: $\cos\theta=\tfrac12$, so $\theta=\dfrac\pi3$.
Answer: (c)""", theme="Angle between unit vectors from a perpendicularity condition")
Q(68, r"""Let $\vec a$, $\vec b$ and $\vec c$ be unit vectors lying on the same plane. What is $\left\{\left(3\vec a+2\vec b\right)\times\left(5\vec a-4\vec c\right)\right\}\cdot\left(\vec b+2\vec c\right)$ equal to?""",
  ["-8", "-32", "8", "0"], "D", "Vector Algebra > Vectors > Scalar Triple Product", 40,
  r"""Step 1: The expression is the scalar triple product of $3\vec a+2\vec b$, $5\vec a-4\vec c$ and $\vec b+2\vec c$.
Step 2: All three are combinations of the coplanar vectors $\vec a,\vec b,\vec c$, so they are coplanar and the triple product is 0.
Answer: (d)""", theme="Triple product of coplanar vectors")
Q(69, r"""What are the values of $x$ for which the angle between the vectors $2x^2\hat i+3x\hat j+\hat k$ and $\hat i-2\hat j+x^2\hat k$ is obtuse?""",
  [r"$0<x<2$", r"$x<0$", r"$x>2$", r"$0\le x\le2$"], "A", VDP, 40,
  r"""Step 1: The angle is obtuse when the dot product is negative: $2x^2-6x+x^2=3x^2-6x<0$.
Step 2: This gives $0<x<2$ (the vectors are never antiparallel for these $x$).
Answer: (a)""", theme="Obtuse angle between two vectors")
Q(70, r"""The position vectors of vertices $A$, $B$ and $C$ of triangle $ABC$ are respectively $\hat j+\hat k$, $3\hat i+\hat j+5\hat k$ and $3\hat j+3\hat k$. What is angle $C$ equal to?""",
  [r"$\dfrac\pi6$", r"$\dfrac\pi4$", r"$\dfrac\pi3$", r"$\dfrac\pi2$"], "D", VDP, 35,
  r"""Step 1: $\overrightarrow{CA}=(0,-2,-2)$ and $\overrightarrow{CB}=(3,-2,2)$.
Step 2: $\overrightarrow{CA}\cdot\overrightarrow{CB}=0+4-4=0$, so angle $C=\dfrac\pi2$.
Answer: (d)""", theme="Angle at a vertex from position vectors")
Q(71, r"""Let $z=[y]$ and $y=[x]-x$, where $[.]$ is the greatest integer function. If $x$ is not an integer but positive, then what is the value of $z$?""", ["-1", "0", "1", "2"], "A",
  "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse", 35,
  r"""Step 1: $y=[x]-x=-\{x\}$, where the fractional part satisfies $0<\{x\}<1$ for non-integer $x$.
Step 2: So $-1<y<0$ and $z=[y]=-1$.
Answer: (a)""", theme="Greatest integer of a negative fractional part")
