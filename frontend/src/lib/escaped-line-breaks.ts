/**
 * Question text can hold a line break as two typed characters, a backslash and an "n" or "r".
 * Many LaTeX commands start the same way (\neq, \right, \rho), so turning every such pair into a
 * line break cut formulas in half: "\right)" reached the learner as "ight)".
 */
const COMMANDS = [
  // Starting with n (\ne and \ni are in the pattern below)
  "nabla", "natural", "ncong", "nearrow", "neg", "neq", "newline", "nexists", "ngeq", "ngeqslant", "ngtr",
  "nleftarrow", "nLeftarrow", "nleftrightarrow", "nLeftrightarrow", "nleq", "nleqslant", "nless", "nmid", "nobreakspace",
  "nolimits", "nonumber", "not", "notin", "notni", "nparallel", "nprec", "npreceq", "nrightarrow", "nRightarrow", "nsim",
  "nsubseteq", "nsucc", "nsucceq", "nsupseteq", "ntriangleleft", "ntriangleright", "nu", "nvdash", "nvDash", "nwarrow",
  // Starting with r
  "raisebox", "rangle", "rbrace", "rbrack", "rceil", "real", "rfloor", "rgroup", "rho", "right", "rightarrow",
  "rightarrowtail", "rightharpoondown", "rightharpoonup", "rightleftarrows", "rightleftharpoons", "rightrightarrows",
  "rightsquigarrow", "rightthreetimes", "risingdotseq", "rm", "rmoustache", "rtimes", "rule", "rvert", "rVert",
];

// Tried in this order at every backslash:
// 1. \\ is a LaTeX row break. Taking it whole keeps "\\r&p&q" in a determinant from reading as "\r".
// 2. A whole command name, so "\not" is maths but "\note" is a new line. "\ni." and "\ne.g." are text.
// 3. What is left is a typed line break.
const TOKEN = new RegExp(String.raw`\\\\|\\(?:(?:${COMMANDS.join("|")})(?![A-Za-z])|n[ei](?![A-Za-z.)]))|\\r\\n|\\[nr]|\r\n?`, "g");

/** Turn typed and Windows line breaks into real ones and leave LaTeX commands alone. */
export function normalizeLineBreaks(text: string): string {
  return text.replace(TOKEN, (token) => (/^(?:\\r\\n|\\[nr]|\r\n?)$/.test(token) ? "\n" : token));
}
