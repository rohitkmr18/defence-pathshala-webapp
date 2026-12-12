from qfmt import Q, P, F, W

# NDA I 2022 Mathematics (publisher solved-paper reprint, English), Q56-78
S2 = "2-Statement Combination"
S3 = "3-Statement Combination"
CODE = "\n\nSelect the correct answer using the code given below:"
LIM = "Differential Calculus > Limits and Continuity > "
DIF = "Differential Calculus > Differentiation > "
APP = "Differential Calculus > Applications of Derivatives > "
IND = "Integral Calculus and Differential Equations > Indefinite Integration > "
DEF = "Integral Calculus and Differential Equations > Definite Integrals > "
ARE = "Integral Calculus and Differential Equations > Area under Curves > "
DEQ = "Integral Calculus and Differential Equations > Differential Equations > "
FUN = "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse"

Q(56, r"""Consider the following statements in respect of the function $y=[x]$, $x\in(-1,1)$ where $[\,.\,]$ is the greatest integer function:

1. Its derivative is 0 at $x=0.5$

2. It is continuous at $x=0$

Which of the above statements is/are correct?""",
  ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "A", LIM + "Continuity", 35,
  r"""Step 1: On $[0,1)$ the function equals 0, so its derivative at $0.5$ is 0 and statement 1 is true.
Step 2: At $x=0$ the left limit is $-1$ and the right limit is 0, so the function jumps and is not continuous there. Statement 2 is false.
Answer: (a)""", pattern=S2, theme="Greatest integer function: derivative and continuity")

Q(57, r"""What is the degree of the differential equation $1+\left(\dfrac{dy}{dx}\right)^2=\left(\dfrac{d^2y}{dx^2}\right)^{4/3}$?""",
  [r"$\dfrac43$", "2", "3", "4"], "D", DEQ + "Order and Degree", 35,
  r"""Step 1: Cube both sides to clear the fractional power: $\left[1+\left(\tfrac{dy}{dx}\right)^2\right]^3=\left(\tfrac{d^2y}{dx^2}\right)^4$.
Step 2: The highest derivative $\tfrac{d^2y}{dx^2}$ now has power 4, so the degree is 4.
Answer: (d)""", theme="Degree after removing a fractional power")

Q(58, r"""A radioactive substance decays at a rate proportional to the amount of substance present. If half of the substance decays in 100 years, then what is the decay constant (proportionality constant)?""",
  [r"$\dfrac{\ln2}{100}$", r"$\dfrac{\ln5}{100}$", r"$\dfrac{\ln10}{100}$", r"$\dfrac{2\ln2}{100}$"], "A", DEQ + "First-order Solutions", 35,
  r"""Step 1: $N=N_0e^{-kt}$, and half remains after 100 years: $\tfrac12=e^{-100k}$.
Step 2: Taking logarithms, $100k=\ln2$, so $k=\dfrac{\ln2}{100}$.
Answer: (a)""", theme="Decay constant from a half-life")

Q(59, r"""What is the domain of the function $f(x)=\sqrt{1-(x-1)^2}$?""",
  ["$(0,1)$", "$[-1,1]$", "$(0,2)$", "$[0,2]$"], "D", FUN, 25,
  r"""Step 1: We need $1-(x-1)^2\ge0$, i.e. $(x-1)^2\le1$.
Step 2: This gives $-1\le x-1\le1$, so $0\le x\le2$.
Answer: (d)""", theme="Domain of a square root of a quadratic")

Q(60, r"""The area of the region bounded by the parabola $y^2=4kx$, where $k>0$ and its latus rectum is 24 square units. What is the value of $k$?""",
  ["1", "2", "3", "4"], "C", ARE + "Area between Curves", 55,
  r"""Step 1: The latus rectum is the line $x=k$, with $y$ from $-2k$ to $2k$.
Step 2: Area $=2\int_0^{2k}\left(k-\dfrac{y^2}{4k}\right)dy=2\left(2k^2-\dfrac{2k^2}3\right)=\dfrac{8k^2}3$.
Step 3: $\dfrac{8k^2}3=24$ gives $k^2=9$, so $k=3$.
Answer: (c)""", theme="Area between a parabola and its latus rectum")

Q(61, r"""What is $\displaystyle\int_0^{\pi/4}\dfrac{dx}{(\sin x+\cos x)^2}$ equal to?""",
  [r"$-\dfrac12$", r"$\dfrac12$", "1", r"$\dfrac32$"], "B", DEF + "Evaluation", 40,
  r"""Step 1: Divide numerator and denominator by $\cos^2x$: the integrand becomes $\dfrac{\sec^2x}{(1+\tan x)^2}$.
Step 2: An antiderivative is $-\dfrac1{1+\tan x}$.
Step 3: $\left[-\dfrac1{1+\tan x}\right]_0^{\pi/4}=-\tfrac12+1=\tfrac12$.
Answer: (b)""", theme="Integral of 1 over (sin + cos) squared")

Q(62, r"""What is $\displaystyle\int(\sin x)^{-1/2}(\cos x)^{-3/2}\,dx$ equal to?""",
  [r"$\sqrt{\tan x}+c$", r"$2\sqrt{\tan x}+c$", r"$\sqrt{\cot x}+c$", r"$\sqrt{2\tan x}+c$"], "B", IND + "Substitution", 45,
  r"""Step 1: Write the integrand as $\dfrac{1}{\sqrt{\tan x}}\cdot\dfrac1{\cos^2x}=(\tan x)^{-1/2}\sec^2x$.
Step 2: Put $t=\tan x$: $\int t^{-1/2}dt=2\sqrt t$.
Step 3: The result is $2\sqrt{\tan x}+c$.
Answer: (b)""", theme="Substitution t = tan x")

Q(63, r"""If $I_1=\displaystyle\int\dfrac{e^x\,dx}{e^x+e^{-x}}$ and $I_2=\displaystyle\int\dfrac{dx}{e^{2x}+1}$, then what is $I_1+I_2$ equal to?""",
  [r"$\dfrac x2+c$", r"$x+c$", r"$\ln(e^x+e^{-x})+c$", r"$\ln(e^x-e^{-x})+c$"], "B", IND + "Substitution", 40,
  r"""Step 1: Multiply the first integrand by $e^x/e^x$: $I_1=\int\dfrac{e^{2x}}{e^{2x}+1}dx$.
Step 2: Then $I_1+I_2=\int\dfrac{e^{2x}+1}{e^{2x}+1}dx=\int dx=x+c$.
Answer: (b)""", theme="Two integrals whose integrands add to 1")

Q(64, r"""What is $\displaystyle\int_{-2}^{-1}\dfrac{x}{|x|}\,dx$ equal to?""",
  ["-2", "-1", "1", "2"], "B", DEF + "Evaluation", 20,
  r"""Step 1: For negative $x$, $|x|=-x$, so $\dfrac x{|x|}=-1$.
Step 2: $\int_{-2}^{-1}(-1)\,dx=-(-1-(-2))=-1$.
Answer: (b)""", theme="Integral of the sign function")

Q(65, r"""How many extreme values does $\sin4x+2x$, where $0<x<\dfrac\pi2$, have?""",
  ["1", "2", "4", "8"], "B", APP + "Maxima and Minima", 50,
  r"""Step 1: $f'(x)=4\cos4x+2=0$ gives $\cos4x=-\tfrac12$.
Step 2: With $0<4x<2\pi$ the solutions are $4x=\tfrac{2\pi}3$ and $\tfrac{4\pi}3$, i.e. $x=\tfrac\pi6,\tfrac\pi3$.
Step 3: $f'$ changes sign at each, so there are 2 extreme values.
Answer: (b)""", theme="Counting extrema of sin 4x plus 2x")

Q(66, r"""What is the maximum value of the function $f(x)=\dfrac1{\tan x+\cot x}$, where $0<x<\dfrac\pi2$?""",
  [r"$\dfrac14$", r"$\dfrac12$", "1", "2"], "B", APP + "Maxima and Minima", 35,
  r"""Step 1: $\tan x+\cot x=\dfrac1{\sin x\cos x}$, so $f(x)=\sin x\cos x=\tfrac12\sin2x$.
Step 2: The maximum of $\sin2x$ is 1, so the maximum of $f$ is $\tfrac12$.
Answer: (b)""", theme="Rewriting a reciprocal of tan plus cot")

Q(67, r"""If $4f(x)-f\left(\dfrac1x\right)=\left(2x+\dfrac1x\right)\left(2x-\dfrac1x\right)$, then what is $f(2)$ equal to?""",
  ["0", "1", "2", "4"], "D", FUN, 55,
  r"""Step 1: The right side is $4x^2-\tfrac1{x^2}$. Replacing $x$ by $\tfrac1x$ gives $4f(\tfrac1x)-f(x)=\tfrac4{x^2}-x^2$.
Step 2: Multiply the first equation by 4 and add: $15f(x)=15x^2$, so $f(x)=x^2$.
Step 3: $f(2)=4$.
Answer: (d)""", theme="Functional equation with f(x) and f(1/x)")

Q(68, r"""If $f(x)=4x+3$, then what is $f\circ f\circ f(-1)$ equal to?""",
  ["-1", "0", "1", "2"], "A", FUN, 20,
  r"""Step 1: $f(-1)=-4+3=-1$.
Step 2: So $-1$ is a fixed point and applying $f$ three times returns $-1$.
Answer: (a)""", theme="Repeated composition at a fixed point")

Q(69, r"""If $x^yy^x=1$, then what is $\dfrac{dy}{dx}$ at $(1,1)$ equal to?""",
  ["-1", "0", "1", "4"], "A", DIF + "Chain, Implicit and Parametric Differentiation", 40,
  r"""Step 1: Take logarithms: $y\ln x+x\ln y=0$.
Step 2: Differentiate: $y'\ln x+\dfrac yx+\ln y+\dfrac{xy'}y=0$.
Step 3: At $(1,1)$ this is $0+1+0+y'=0$, so $y'=-1$.
Answer: (a)""", theme="Implicit differentiation of x^y y^x")

Q(70, r"""If $y=(x^x)^x$, then what is the value of $\dfrac{dy}{dx}$ at $x=1$?""",
  [r"$\dfrac12$", "1", "2", "4"], "B", DIF + "Chain, Implicit and Parametric Differentiation", 40,
  r"""Step 1: $y=x^{x^2}$, so $\ln y=x^2\ln x$.
Step 2: $\dfrac{y'}y=2x\ln x+x$; at $x=1$, $y=1$ and $y'=0+1=1$.
Answer: (b)""", theme="Logarithmic differentiation of a tower")

Q(71, r"""Let $y=[x+1]$, $-4<x<-3$ where $[\,.\,]$ is the greatest integer function. What is the derivative of $y$ with respect to $x$ at $x=-3.5$?""",
  ["-4", "-3.5", "-3", "0"], "D", DIF + "Standard Derivatives and Rules", 20,
  r"""Step 1: For $-4<x<-3$, $x+1\in(-3,-2)$, so $[x+1]=-3$.
Step 2: A constant function has derivative 0.
Answer: (d)""", theme="Derivative of a greatest integer function on an interval")

Q(72, r"""If $\dfrac{dy}{dx}=(\ln5)\,y$ with $y(0)=\ln5$, then what is $y(1)$ equal to?""",
  ["0", "5", r"$2\ln5$", r"$5\ln5$"], "D", DEQ + "First-order Solutions", 35,
  r"""Step 1: Separating variables, $y=Ce^{x\ln5}=C\cdot5^x$.
Step 2: $y(0)=C=\ln5$, so $y(1)=5\ln5$.
Answer: (d)""", theme="Exponential growth equation with a given start")

Q(73, r"""Consider the following in respect of the function $f(x)=10^x$.

1. Its domain is $(-\infty,\infty)$

2. It is continuous function

3. It is differentiable at $x=0$

Which of the above statements are correct?""",
  ["1 and 2 only", "2 and 3 only", "1 and 3 only", "1, 2 and 3"], "D", LIM + "Continuity", 20,
  r"""Step 1: $10^x$ is defined for every real $x$, is continuous everywhere, and has derivative $10^x\ln10$ everywhere, including $x=0$.
Step 2: So all three statements are correct.
Answer: (d)""", pattern=S3, theme="Properties of an exponential function")

Q(74, r"""What is $\displaystyle\lim_{x\to0}x^3(\operatorname{cosec}x)^2$ equal to?""",
  ["0", r"$\dfrac12$", "1", "Limit does not exist"], "A", LIM + "Limits", 25,
  r"""Step 1: $x^3\operatorname{cosec}^2x=x\left(\dfrac x{\sin x}\right)^2$.
Step 2: As $x\to0$, $\tfrac x{\sin x}\to1$, so the product tends to $0\cdot1=0$.
Answer: (a)""", theme="Limit with a standard sine limit")

Q(75, r"""What is $\displaystyle\lim_{x\to1}\dfrac{x^3-1}{\sqrt x-1}$ equal to?""",
  ["0", "3", "6", "Limit does not exist"], "C", LIM + "Limits", 30,
  r"""Step 1: $x^3-1=(x-1)(x^2+x+1)$ and $x-1=(\sqrt x-1)(\sqrt x+1)$.
Step 2: The expression becomes $(\sqrt x+1)(x^2+x+1)\to2\cdot3=6$.
Answer: (c)""", theme="Rationalising the denominator in a limit")

Q(76, r"""In which one of the following intervals is the function $f(x)=\dfrac{x^3}3-\dfrac{7x^2}2+6x+5$ decreasing?""",
  [r"$(-\infty,1)$ only", "$(1,6)$", r"$(6,\infty)$ only", r"$(-\infty,1)\cup(5,\infty)$"], "B", APP + "Increasing and Decreasing Functions", 30,
  r"""Step 1: $f'(x)=x^2-7x+6=(x-1)(x-6)$.
Step 2: $f'<0$ exactly for $1<x<6$, so $f$ is decreasing on $(1,6)$.
Answer: (b)""", theme="Interval of decrease of a cubic")

Q(77, r"""If the derivative of the function $f(x)=\dfrac mx+2nx+1$ vanishes at $x=2$, then what is the value of $m+8n$?""",
  ["-2", "0", "2", "Cannot be determined due to insufficient data"], "D", DIF + "Standard Derivatives and Rules", 35,
  r"""Step 1: $f'(x)=-\dfrac m{x^2}+2n$, and $f'(2)=0$ gives $-\dfrac m4+2n=0$, i.e. $m=8n$.
Step 2: Then $m+8n=16n$, which depends on $n$, and $n$ is not fixed.
Answer: (d)""", theme="One condition for two unknowns")

Q(78, r"""What is the area included in the first quadrant between the curves $y=x$ and $y=x^3$?""",
  [r"$\dfrac18$ square unit", r"$\dfrac14$ square unit", r"$\dfrac12$ square unit", "1 square unit"], "B", ARE + "Area between Curves", 30,
  r"""Step 1: The curves meet at $x=0$ and $x=1$ in the first quadrant, with $x\ge x^3$ between them.
Step 2: Area $=\int_0^1(x-x^3)\,dx=\tfrac12-\tfrac14=\tfrac14$.
Answer: (b)""", theme="Area between a line and a cubic")
