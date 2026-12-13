from qfmt import Q, P, F, W

# NDA II 2022 Mathematics, Set A (DFRG-S-MTH), English pages, Q72-92
S2 = "2-Statement Combination"
FUN = "Algebra > Sets, Relations and Functions > Functions: Domain, Range, Composition and Inverse"
LIM = "Differential Calculus > Limits and Continuity > Limits"
STD = "Differential Calculus > Differentiation > Standard Derivatives and Rules"
CIP = "Differential Calculus > Differentiation > Chain, Implicit and Parametric Differentiation"
MXM = "Differential Calculus > Applications of Derivatives > Maxima and Minima"
SUB = "Integral Calculus and Differential Equations > Indefinite Integration > Substitution"
IBP = "Integral Calculus and Differential Equations > Indefinite Integration > Integration by Parts"

Q(72, r"""If $f(x)=4x+1$ and $g(x)=kx+2$ such that $f\circ g(x)=g\circ f(x)$, then what is the value of $k$?""", ["7", "5", "4", "3"], "A", FUN, 25,
  r"""Step 1: $f(g(x))=4(kx+2)+1=4kx+9$ and $g(f(x))=k(4x+1)+2=4kx+k+2$.
Step 2: Equating, $9=k+2$, so $k=7$.
Answer: (a)""", theme="Commuting linear functions")
Q(73, r"""What is the minimum value of the function $f(x)=\log_{10}(x^2+2x+11)$?""", ["0", "1", "2", "10"], "B", MXM, 30,
  r"""Step 1: $x^2+2x+11=(x+1)^2+10\ge10$, with minimum 10 at $x=-1$.
Step 2: Since $\log_{10}$ is increasing, the minimum of $f$ is $\log_{10}10=1$.
Answer: (b)""", theme="Minimum of a logarithm of a quadratic")
Q(74, r"""What is $\displaystyle\int(x^x)^2(1+\ln x)\,dx$ equal to?""", [r"$x^{2x}+c$", r"$\dfrac12x^{2x}+c$", r"$2x^{2x}+c$", r"$\dfrac12x^x+c$"], "B", SUB, 45,
  r"""Step 1: Put $u=x^{2x}$; then $\ln u=2x\ln x$ and $\dfrac{du}{dx}=2x^{2x}(1+\ln x)$.
Step 2: So $\int x^{2x}(1+\ln x)\,dx=\dfrac12u+c=\dfrac12x^{2x}+c$.
Answer: (b)""", theme="Substitution with x^(2x)")
Q(75, r"""What is $\displaystyle\int e^x\{1+\ln x+x\ln x\}\,dx$ equal to?""", [r"$xe^x\ln x+c$", r"$x^2e^x\ln x+c$", r"$x+e^x\ln x+c$", r"$xe^x+\ln x+c$"], "A", IBP, 45,
  r"""Step 1: Let $g(x)=x\ln x$, so $g'(x)=1+\ln x$ and the integrand is $e^x\{g(x)+g'(x)\}$.
Step 2: $\int e^x\{g+g'\}dx=e^xg(x)+c=xe^x\ln x+c$.
Answer: (a)""", theme="Integral of e^x times (g + g')")
Q(76, r"""What is $\displaystyle\int\frac{(\cos x)^{1.5}-(\sin x)^{1.5}}{\sqrt{\sin x\cdot\cos x}}\,dx$ equal to?""",
  [r"$\sqrt{\sin x}-\sqrt{\cos x}+c$", r"$\sqrt{\sin x}+\sqrt{\cos x}+c$", r"$2\sqrt{\sin x}+2\sqrt{\cos x}+c$", r"$\dfrac12\sqrt{\sin x}+\dfrac12\sqrt{\cos x}+c$"], "C", SUB, 50,
  r"""Step 1: Split the integrand: $\dfrac{\cos x}{\sqrt{\sin x}}-\dfrac{\sin x}{\sqrt{\cos x}}$.
Step 2: $\int\dfrac{\cos x}{\sqrt{\sin x}}dx=2\sqrt{\sin x}$ and $\int\dfrac{\sin x}{\sqrt{\cos x}}dx=-2\sqrt{\cos x}$, so the result is $2\sqrt{\sin x}+2\sqrt{\cos x}+c$.
Answer: (c)""", theme="Integral by splitting into two substitutions")
Q(77, r"""If $y=\dfrac{x\sqrt{x^2-16}}2-8\ln\left|x+\sqrt{x^2-16}\right|$, then what is $\dfrac{dy}{dx}$ equal to?""",
  [r"$x\sqrt{x^2-16}$", r"$x-\sqrt{x^2-16}$", r"$\sqrt{x^2-16}$", r"$4\sqrt{x^2-16}$"], "C", STD, 50,
  r"""Step 1: $\dfrac{d}{dx}\dfrac{x\sqrt{x^2-16}}2=\dfrac12\left(\sqrt{x^2-16}+\dfrac{x^2}{\sqrt{x^2-16}}\right)$ and $\dfrac{d}{dx}\,8\ln\left|x+\sqrt{x^2-16}\right|=\dfrac8{\sqrt{x^2-16}}$.
Step 2: Over a common denominator, $\dfrac{dy}{dx}=\dfrac{(x^2-16)+x^2-16}{2\sqrt{x^2-16}}=\sqrt{x^2-16}$.
Answer: (c)""", theme="Derivative of a standard integral form")
Q(78, r"""If $y=(x^x)^x$, then which one of the following is correct?""",
  [r"$\dfrac{dy}{dx}+xy(1+2\ln x)=0$", r"$\dfrac{dy}{dx}-xy(1+2\ln x)=0$", r"$\dfrac{dy}{dx}-2xy(1+\ln x)=0$", r"$\dfrac{dy}{dx}+2xy(1+\ln x)=0$"], "B", CIP, 40,
  r"""Step 1: $y=x^{x^2}$, so $\ln y=x^2\ln x$.
Step 2: Differentiating, $\dfrac1y\dfrac{dy}{dx}=2x\ln x+x$, so $\dfrac{dy}{dx}-xy(1+2\ln x)=0$.
Answer: (b)""", theme="Logarithmic differentiation of (x^x)^x")
Q(79, r"""What is the maximum value of $3(\sin x-\cos x)+4(\cos^3x-\sin^3x)$?""", ["1", r"$\sqrt2$", r"$\sqrt3$", "2"], "B", MXM, 60,
  r"""Step 1: Put $t=\sin x-\cos x$, so $\sin x\cos x=\dfrac{1-t^2}2$ and $\cos^3x-\sin^3x=-t\left(1+\dfrac{1-t^2}2\right)$. The expression becomes $2t^3-3t$ with $|t|\le\sqrt2$.
Step 2: Its critical points are $t=\pm\dfrac1{\sqrt2}$ and the end points are $\pm\sqrt2$; the largest value is $\sqrt2$ (at $t=-\frac1{\sqrt2}$ and $t=\sqrt2$).
Answer: (b)""", theme="Maximum of a trigonometric expression via substitution")
Q(80, r"""What is the area of the region (in the first quadrant) bounded by $y=\sqrt{1-x^2}$, $y=x$ and $y=0$?""", [r"$\dfrac\pi4$", r"$\dfrac\pi6$", r"$\dfrac\pi8$", r"$\dfrac\pi{12}$"], "C",
  "Integral Calculus and Differential Equations > Area under Curves > Area between Curve and Axis", 40,
  r"""Step 1: The region is the sector of the unit circle between the $x$-axis and the line $y=x$, whose angle is $\dfrac\pi4$.
Step 2: Area $=\dfrac12\cdot1^2\cdot\dfrac\pi4=\dfrac\pi8$.
Answer: (c)""", theme="Area of a circular sector bounded by y = x")
Q(81, r"""What is the area of the region bounded by $x-|y|=0$ and $x-2=0$?""", ["1", "2", "4", "8"], "C",
  "Integral Calculus and Differential Equations > Area under Curves > Area between Curves", 35,
  r"""Step 1: $x=|y|$ is the pair of lines $y=\pm x$ for $x\ge0$; with $x=2$ they enclose a triangle with vertices $(0,0),(2,2),(2,-2)$.
Step 2: Area $=\dfrac12\cdot4\cdot2=4$.
Answer: (c)""", theme="Area between y = |x| lines and a vertical line")
Q(82, r"""If $f(\alpha)=\sqrt{\sec^2\alpha-1}$, then what is $\dfrac{f(\alpha)+f(\beta)}{1-f(\alpha)f(\beta)}$ equal to?""",
  [r"$f(\alpha-\beta)$", r"$f(\alpha+\beta)$", r"$f(\alpha)f(\beta)$", r"$f(\alpha\beta)$"], "B", "Trigonometry > Trigonometric Ratios and Identities > Compound and Multiple Angles", 40,
  r"""Step 1: $f(\alpha)=\sqrt{\tan^2\alpha}=\tan\alpha$ for acute $\alpha$.
Step 2: The expression is $\dfrac{\tan\alpha+\tan\beta}{1-\tan\alpha\tan\beta}=\tan(\alpha+\beta)=f(\alpha+\beta)$.
Answer: (b)""", theme="Tangent addition formula through f(a) = tan a")
F(82, "f(a) = |tan a|, so the identity holds only for acute angles with a + b < 90 degrees; the item does not state this")
Q(83, r"""If $f(x)=\ln\left(x+\sqrt{1+x^2}\right)$, then which one of the following is correct?""",
  [r"$f(x)+f(-x)=0$", r"$f(x)-f(-x)=0$", r"$2f(x)=f(-x)$", r"$f(x)=2f(-x)$"], "A", FUN, 35,
  r"""Step 1: $f(-x)=\ln\left(\sqrt{1+x^2}-x\right)$ and $\left(\sqrt{1+x^2}+x\right)\left(\sqrt{1+x^2}-x\right)=1$.
Step 2: So $f(-x)=-f(x)$ and $f(x)+f(-x)=0$.
Answer: (a)""", theme="Odd function f(x) = ln(x + sqrt(1+x^2))")
Q(84, r"""What is $\displaystyle\lim_{x\to0}\dfrac{x}{\sqrt{1-\cos4x}}$ equal to?""", [r"$\dfrac1{2\sqrt2}$", r"$-\dfrac1{2\sqrt2}$", r"$\sqrt2$", "Limit does not exist"], "D", LIM, 40,
  r"""Step 1: $1-\cos4x=2\sin^22x$, so the expression is $\dfrac{x}{\sqrt2\,|\sin2x|}$.
Step 2: As $x\to0^+$ it tends to $\dfrac1{2\sqrt2}$ and as $x\to0^-$ to $-\dfrac1{2\sqrt2}$, so the limit does not exist.
Answer: (d)""", theme="Limit with a square root of 1 - cos 4x")
Q(85, r"""What is $\displaystyle\lim_{x\to\frac\pi2}\dfrac{4x-2\pi}{\cos x}$ equal to?""", ["-4", "-2", "2", "4"], "A", LIM, 30,
  r"""Step 1: Put $h=x-\dfrac\pi2$; then $4x-2\pi=4h$ and $\cos x=-\sin h$.
Step 2: The limit is $\lim\dfrac{4h}{-\sin h}=-4$.
Answer: (a)""", theme="Limit at pi/2 using a shift")
Q(86, r"""If $f(x)=\dfrac{x^2+x+|x|}{x}$, then what is $\displaystyle\lim_{x\to0}f(x)$ equal to?""", ["0", "1", "2", r"$\displaystyle\lim_{x\to0}f(x)$ does not exist"], "D", LIM, 35,
  r"""Step 1: For $x>0$, $f(x)=\dfrac{x^2+2x}{x}=x+2\to2$.
Step 2: For $x<0$, $f(x)=\dfrac{x^2}{x}=x\to0$. The one-sided limits differ, so the limit does not exist.
Answer: (d)""", theme="One-sided limits with a modulus")
Q(87, r"""What is $\displaystyle\lim_{h\to0}\dfrac{\sin^2(x+h)-\sin^2x}{h}$ equal to?""", [r"$\sin^2x$", r"$\cos^2x$", r"$\sin2x$", r"$\cos2x$"], "C", LIM, 25,
  r"""Step 1: The limit is the derivative of $\sin^2x$ from first principles.
Step 2: $\dfrac{d}{dx}\sin^2x=2\sin x\cos x=\sin2x$.
Answer: (c)""", theme="Derivative of sin^2 x as a limit")
Q(88, r"""Let $f(x)$ be a function such that $f'(x)=g(x)$ and $f''(x)=-f(x)$. Let $h(x)=\{f(x)\}^2+\{g(x)\}^2$. Then consider the following statements:

1. $h'(3)=0$

2. $h(1)=h(2)$""" + "\n\nWhich of the statements given above is/are correct?", ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"], "C",
  "Differential Calculus > Differentiation > Higher-order Derivatives", 40,
  r"""Step 1: $h'(x)=2ff'+2gg'=2fg+2g\,f''=2fg-2gf=0$ for all $x$, so $h'(3)=0$ (1 true).
Step 2: $h$ is constant, so $h(1)=h(2)$ (2 true).
Answer: (c)""", pattern=S2, theme="A function whose derivative relations make h constant")
Q(89, r"""If $y=\ln^2\left(\dfrac{x^2-x+1}{x^2+x+1}\right)$, then what is $\dfrac{dy}{dx}$ at $x=0$ equal to?""", ["-2", "0", "1", "2"], "B", CIP, 35,
  r"""Step 1: $\dfrac{dy}{dx}=2\ln r\cdot\dfrac{r'}{r}$ with $r=\dfrac{x^2-x+1}{x^2+x+1}$.
Step 2: At $x=0$, $r=1$ so $\ln r=0$ and $\dfrac{dy}{dx}=0$.
Answer: (b)""", theme="Derivative of a squared logarithm at a point")
Q(90, r"""If $\dfrac{d}{dx}\left(\dfrac{1+x^4+x^8}{1-x^2+x^4}\right)=ax+bx^3$, then which one of the following is correct?""", [r"$a=b$", r"$a=2b$", r"$a+b=0$", r"$2a=b$"], "D", STD, 45,
  r"""Step 1: $1+x^4+x^8=(1+x^2+x^4)(1-x^2+x^4)$, so the fraction equals $1+x^2+x^4$.
Step 2: Its derivative is $2x+4x^3$, so $a=2$, $b=4$ and $2a=b$.
Answer: (d)""", theme="Derivative after factorising a quotient")
Q(91, r"""Under which one of the following conditions does the function $f(x)=(p\sec x)^2+(q\operatorname{cosec}x)^2$ attain minimum value?""",
  [r"$\tan^2x=\dfrac qp$", r"$\cot^2x=\dfrac qp$", r"$\tan^2x=pq$", r"$\cot^2x=pq$"], "A", MXM, 55,
  r"""Step 1: $f(x)=p^2+q^2+p^2\tan^2x+q^2\cot^2x$.
Step 2: By AM-GM the sum $p^2\tan^2x+q^2\cot^2x$ is least when $p^2\tan^2x=q^2\cot^2x$, i.e. $\tan^4x=\dfrac{q^2}{p^2}$, so $\tan^2x=\dfrac qp$ for positive $p,q$.
Answer: (a)""", theme="Minimum of p^2 sec^2 x + q^2 cosec^2 x")
Q(92, r"""Where does the function $f(x)=\displaystyle\sum_{j=1}^{7}(x-j)^2$ attain its minimum value?""", [r"$x=3.5$", r"$x=4$", r"$x=4.5$", r"$x=5$"], "B", MXM, 30,
  r"""Step 1: $f'(x)=2\sum(x-j)=2(7x-28)$.
Step 2: $f'(x)=0$ gives $x=4$, the mean of $1,\dots,7$, and $f''>0$ so this is the minimum.
Answer: (b)""", theme="Minimum of a sum of squared deviations")
