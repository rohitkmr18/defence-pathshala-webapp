from qfmt import Q, P, F, W

# NDA I 2022 Mathematics (publisher solved-paper reprint, English), Q79-100
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
LS = "Linked Item Set"
CGB = "Analytical Geometry > Coordinate Geometry Basics > "
LIN = "Analytical Geometry > Straight Lines > "
CIR = "Analytical Geometry > Circles > "
CON = "Analytical Geometry > Conic Sections > "
TD = "Analytical Geometry > Three-dimensional Geometry > "
VEC = "Vector Algebra > Vectors > "

Q(79, r"""If $xy=4225$ where $x,y$ are natural numbers, then what is the minimum value of $x+y$?""",
  ["130", "260", "2113", "4226"], "A", "Algebra > Quadratic Equations and Inequalities > Inequalities", 35,
  r"""Step 1: $4225=65^2$.
Step 2: For a fixed product, $x+y$ is least when $x=y$ (AM-GM), so $x=y=65$ and the minimum is 130.
Answer: (a)""", theme="Minimum sum for a fixed product")

Q(80, r"""What does the equation $x\dfrac{dy}{dx}-2y=0$ represent?""",
  ["A family of straight lines", "A family of circles", "A family of parabolas", "A family of ellipses"], "C",
  "Integral Calculus and Differential Equations > Differential Equations > First-order Solutions", 30,
  r"""Step 1: Separate variables: $\dfrac{dy}y=\dfrac{2\,dx}x$.
Step 2: Integrating, $y=Cx^2$, which is a family of parabolas.
Answer: (c)""", theme="Solving x dy/dx = 2y")

Q(81, r"""If the points with coordinates $(-5,0)$, $(5p^2,10p)$ and $(5q^2,10q)$ are collinear, then what is the value of $pq$ where $p\ne q$?""",
  ["-2", "-1", "1", "3"], "C", CGB + "Area of Triangle and Polygon", 50,
  r"""Step 1: Slope from $(-5,0)$ to $(5p^2,10p)$ is $\dfrac{2p}{p^2+1}$; to $(5q^2,10q)$ it is $\dfrac{2q}{q^2+1}$.
Step 2: Equal slopes give $p(q^2+1)=q(p^2+1)$, i.e. $(q-p)(pq-1)=0$.
Step 3: Since $p\ne q$, $pq=1$.
Answer: (c)""", theme="Collinearity of three points on a parabola")

Q(82, r"""What is the equation of the straight line which passes through the point $(1,-2)$ and cuts off equal intercepts from the axes?""",
  ["$x+y-1=0$", "$x-y-1=0$", "$x+y+1=0$", "$x-y-2=0$"], "C", LIN + "Slope and Equations of a Line", 30,
  r"""Step 1: Equal intercepts means $\dfrac xa+\dfrac ya=1$, i.e. $x+y=a$.
Step 2: Through $(1,-2)$: $a=-1$, giving $x+y+1=0$.
Answer: (c)""", theme="Line with equal intercepts through a point")

Q(83, r"""What is the equation of the circle which touches both the axes in the first quadrant and the line $y-2=0$?""",
  ["$x^2+y^2-2x-2y-1=0$", "$x^2+y^2+2x+2y+1=0$", "$x^2+y^2-2x-2y+1=0$", "$x^2+y^2-4x-4y+4=0$"], "C", CIR + "Equation and Parameters", 45,
  r"""Step 1: A circle touching both axes in the first quadrant has centre $(r,r)$ and radius $r$.
Step 2: Touching $y=2$ from below needs $2-r=r$, so $r=1$.
Step 3: $(x-1)^2+(y-1)^2=1$, i.e. $x^2+y^2-2x-2y+1=0$.
Answer: (c)""", theme="Circle tangent to both axes and a line")

Q(84, r"""What is the equation of the parabola with focus $(-3,0)$ and directrix $x-3=0$?""",
  ["$y^2=3x$", "$x^2=12y$", "$y^2=12x$", "$y^2=-12x$"], "D", CON + "Parabola", 30,
  r"""Step 1: The vertex is the midpoint of the focus and the directrix foot: $(0,0)$, and $a=3$.
Step 2: The focus lies to the left of the directrix, so the parabola opens left: $y^2=-4ax=-12x$.
Answer: (d)""", theme="Parabola from focus and directrix")

Q(85, r"""What is the distance between the foci of the ellipse $x^2+2y^2=1$?""",
  ["1", r"$\sqrt2$", "2", r"$2\sqrt2$"], "B", CON + "Ellipse", 35,
  r"""Step 1: $\dfrac{x^2}1+\dfrac{y^2}{1/2}=1$, so $a^2=1$ and $b^2=\tfrac12$.
Step 2: $c^2=a^2-b^2=\tfrac12$, so $c=\tfrac1{\sqrt2}$ and the foci are $2c=\sqrt2$ apart.
Answer: (b)""", theme="Focal distance of an ellipse")

Q(86, r"""Let $a,b,c$ be the lengths of sides $BC$, $CA$, $AB$ respectively of a triangle $ABC$. If $p$ is the perimeter and $q$ is the area of the triangle, then what is $p\,(p-2a)\tan\left(\dfrac A2\right)$ equal to?""",
  ["$q$", "$2q$", "$3q$", "$4q$"], "D", "Trigonometry > Properties of Triangles > Ratios of Sides and Angles", 50,
  r"""Step 1: With $s=\tfrac p2$, $p(p-2a)=2s\cdot2(s-a)=4s(s-a)$.
Step 2: $\tan\dfrac A2=\dfrac{\Delta}{s(s-a)}$ where $\Delta=q$.
Step 3: The product is $4s(s-a)\cdot\dfrac q{s(s-a)}=4q$.
Answer: (d)""", theme="Half-angle tangent with perimeter and area")

Q(87, r"""A straight line passes through the point of intersection of $x+2y+2=0$ and $2x-3y-3=0$. It cuts equal intercepts in the fourth quadrant. What is the sum of the absolute values of the intercepts?""",
  ["2", "3", "4", "6"], "A", LIN + "Concurrency and Families of Lines", 50,
  r"""Step 1: Solving the two lines gives the point $(0,-1)$.
Step 2: Intercepts equal in size and lying in the fourth quadrant are $a$ on the $x$-axis and $-a$ on the $y$-axis: $\dfrac xa-\dfrac ya=1$.
Step 3: Through $(0,-1)$: $\dfrac1a=1$, so $a=1$ and the intercepts are $1$ and $-1$, with absolute values summing to 2.
Answer: (a)""", theme="Line through an intersection point with equal intercepts")

Q(88, r"""Under which one of the following conditions are the lines $ax+by+c=0$ and $bx+ay+c=0$ parallel $(a\ne0,\ b\ne0)$?""",
  ["$a-b=0$ only", "$a+b=0$ only", "$a^2-b^2=0$", "$ab+1=0$"], "C", LIN + "Angle between Lines", 35,
  r"""Step 1: The slopes are $-\dfrac ab$ and $-\dfrac ba$.
Step 2: Parallel lines need equal slopes: $\dfrac ab=\dfrac ba$, so $a^2=b^2$, i.e. $a^2-b^2=0$.
Answer: (c)""", theme="Parallel condition for two lines")

Q(89, r"""What is the equation of the locus of the mid-point of the line segment obtained by cutting the line $x+y=p$ (where $p$ is a real number) by the coordinate axes?""",
  ["$x-y=0$", "$x+y=0$", "$x-y=p$", "$x+y=p$"], "A", CGB + "Locus", 40,
  r"""Step 1: The line meets the axes at $(p,0)$ and $(0,p)$.
Step 2: The mid-point is $\left(\tfrac p2,\tfrac p2\right)$, so its $x$ and $y$ coordinates are always equal.
Step 3: The locus is $x-y=0$.
Answer: (a)""", theme="Locus of the midpoint of an intercept segment")

Q(90, r"""If the point $(x,y)$ is equidistant from the points $(2a,0)$ and $(0,3a)$ where $a>0$, then which one of the following is correct?""",
  ["$2x-3y=0$", "$3x-2y=0$", "$4x-6y+5a=0$", "$4x-6y-5a=0$"], "C", CGB + "Locus", 35,
  r"""Step 1: Equal squared distances: $(x-2a)^2+y^2=x^2+(y-3a)^2$.
Step 2: $-4ax+4a^2=-6ay+9a^2$, i.e. $4ax-6ay+5a^2=0$.
Step 3: Dividing by $a$, $4x-6y+5a=0$.
Answer: (c)""", theme="Perpendicular bisector of two points")

P("i22_plane", "A plane and the sphere through its intercepts",
  r"""The plane $6x+ky+3z-12=0$ where $k\ne0$ meets the coordinate axes at $A$, $B$, $C$ respectively. The equation of the sphere passing through the origin and $A$, $B$, $C$ is $x^2+y^2+z^2-2x-3y-4z=0$.""")
Q(91, r"""What is the value of $k$?""", ["3", "4", "6", "12"], "B", TD + "Equation of a Plane", 40,
  r"""Step 1: The plane meets the axes at $A(2,0,0)$, $B\left(0,\tfrac{12}k,0\right)$ and $C(0,0,4)$.
Step 2: A sphere through the origin and these points has the form $x^2+y^2+z^2-OA\,x-OB\,y-OC\,z=0$.
Step 3: Comparing with $-3y$ gives $\tfrac{12}k=3$, so $k=4$.
Answer: (b)""", passage="i22_plane", pattern=LS, theme="Intercepts of a plane from a sphere through them")
Q(92, r"""If $p$ is the perpendicular distance from the centre of the sphere to the plane, then which one of the following is correct?""",
  ["$0<p<0.5$", "$0.5<p<1$", "$1<p<1.5$", "$p>1.5$"], "B", TD + "Distance and Angle in Space", 50,
  r"""Step 1: The sphere has centre $\left(1,\tfrac32,2\right)$ and the plane is $6x+4y+3z-12=0$.
Step 2: $p=\dfrac{|6+6+6-12|}{\sqrt{36+16+9}}=\dfrac6{\sqrt{61}}\approx0.77$.
Answer: (b)""", passage="i22_plane", pattern=LS, theme="Distance from a sphere's centre to a plane")
Q(93, r"""What is the equation of the line through the origin and the centre of the sphere?""",
  ["$x=y=z$", "$2x=3y=4z$", "$6x=3y=4z$", "$6x=4y=3z$"], "D", TD + "Line in Space", 35,
  r"""Step 1: The centre is $\left(1,\tfrac32,2\right)$, so the direction ratios are $(2,3,4)$.
Step 2: The line is $\dfrac x2=\dfrac y3=\dfrac z4$, i.e. $6x=4y=3z$.
Answer: (d)""", passage="i22_plane", pattern=LS, theme="Line through the origin and a sphere's centre")

P("i22_k", "A plane through a given point",
  r"""Let the plane $\dfrac{2x}k+\dfrac{2y}3+\dfrac z3=2$ pass through the point $(2,3,-6)$.""")
Q(94, r"""What are the direction ratios of a normal to the plane?""",
  [r"$\langle3,2,1\rangle$", r"$\langle2,3,6\rangle$", r"$\langle6,3,2\rangle$", r"$\langle1,2,3\rangle$"], "A", TD + "Direction Cosines and Direction Ratios", 40,
  r"""Step 1: Substituting $(2,3,-6)$: $\dfrac4k+2-2=2$, so $k=2$.
Step 2: The plane is $x+\tfrac{2y}3+\tfrac z3=2$, i.e. $3x+2y+z=6$.
Step 3: A normal has direction ratios $\langle3,2,1\rangle$.
Answer: (a)""", passage="i22_k", pattern=LS, theme="Normal to a plane through a given point")
Q(95, r"""If $p,q$ and $r$ are the intercepts made by the plane on the coordinate axes respectively, then what is $(p+q+r)$ equal to?""",
  ["10", "11", "12", "13"], "B", TD + "Equation of a Plane", 30,
  r"""Step 1: From $3x+2y+z=6$ the intercepts are $p=2$, $q=3$, $r=6$.
Step 2: $p+q+r=11$.
Answer: (b)""", passage="i22_k", pattern=LS, theme="Sum of the axis intercepts of a plane")

Q(96, r"""If $4\hat i+\hat j-3\hat k$ and $p\hat i+q\hat j-2\hat k$ are collinear vectors, then what are the possible values of $p$ and $q$ respectively?""",
  ["4, 1", "1, 4", r"$\dfrac83,\dfrac23$", r"$\dfrac23,\dfrac83$"], "C", VEC + "Basics and Position Vectors", 35,
  r"""Step 1: Collinear vectors have proportional components: $\dfrac p4=\dfrac q1=\dfrac{-2}{-3}=\dfrac23$.
Step 2: So $p=\dfrac83$ and $q=\dfrac23$.
Answer: (c)""", theme="Proportional components of collinear vectors")

Q(97, r"""If $\vec a,\vec b,\vec c$ are the position vectors of the vertices $A,B,C$ respectively of a triangle $ABC$ and $G$ is the centroid of the triangle, then what is $\overrightarrow{AG}$ equal to?""",
  [r"$\dfrac{\vec a+\vec b+\vec c}3$", r"$\dfrac{2\vec a-\vec b-\vec c}3$", r"$\dfrac{\vec b+\vec c-2\vec a}3$", r"$\dfrac{\vec a-2\vec b-2\vec c}3$"], "C", VEC + "Basics and Position Vectors", 25,
  r"""Step 1: The centroid has position vector $\dfrac{\vec a+\vec b+\vec c}3$.
Step 2: $\overrightarrow{AG}=\vec g-\vec a=\dfrac{\vec b+\vec c-2\vec a}3$.
Answer: (c)""", theme="Vector from a vertex to the centroid")

Q(98, r"""Consider the following statements:

1. Dot product over vector addition is distributive

2. Cross product over vector addition is distributive

3. Cross product of vectors is associative

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "1 and 2 only", "1, 2 and 3"], "C", VEC + "Vector (Cross) Product", 25,
  r"""Step 1: Both $\vec a\cdot(\vec b+\vec c)=\vec a\cdot\vec b+\vec a\cdot\vec c$ and $\vec a\times(\vec b+\vec c)=\vec a\times\vec b+\vec a\times\vec c$ hold.
Step 2: The cross product is not associative: $\hat i\times(\hat i\times\hat j)=-\hat j$ but $(\hat i\times\hat i)\times\hat j=\vec0$.
Answer: (c)""", pattern=S3, theme="Algebraic laws of dot and cross products")

Q(99, r"""$\vec a,\vec b,\vec c$ be three non-zero vectors such that $\vec a\times\vec b=\vec c$. Consider the following statements:

1. $\vec a$ is unique if $\vec b$ and $\vec c$ are given

2. $\vec c$ is unique if $\vec a$ and $\vec b$ are given

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "B", VEC + "Vector (Cross) Product", 40,
  r"""Step 1: Given $\vec a$ and $\vec b$, the product $\vec a\times\vec b$ is a single vector, so 2 is true.
Step 2: Given $\vec b$ and $\vec c$, any $\vec a+t\vec b$ also gives $\vec c$ because $\vec b\times\vec b=\vec0$, so $\vec a$ is not unique and 1 is false.
Answer: (b)""", pattern=S2, theme="Uniqueness in a cross product equation")

Q(100, r"""Let $\vec a$ and $\vec b$ be two unit vectors such that $|\vec a-\vec b|<2$. If $2\theta$ is the angle between $\vec a$ and $\vec b$, then which one of the following is correct?""",
  [r"$0<\sin\theta<1$ only", r"$-\dfrac12<\sin\theta<\dfrac12$ only", r"$-1<\sin\theta<0$ only", r"$-1<\sin\theta<1$"], "D", VEC + "Scalar (Dot) Product", 45,
  r"""Step 1: $|\vec a-\vec b|^2=2-2\cos2\theta=4\sin^2\theta$, so $|\vec a-\vec b|=2|\sin\theta|$.
Step 2: The condition $|\vec a-\vec b|<2$ becomes $|\sin\theta|<1$, i.e. $-1<\sin\theta<1$.
Answer: (d)""", theme="Unit vectors with difference of length below 2")
F(100, "Taking 2*theta as the angle between vectors (0 to pi), sin(theta) lies in [0, 1); option (d) is the only one that covers it, and it matches the printed key.")
