/** A question shown on a public, indexable sample-questions page. Text may contain $...$ LaTeX. */
export type PublicSampleQuestion = {
  id: string;
  /** Where the question comes from, shown above it, e.g. "UPSC NDA (II) 2025, Mathematics Q.9". */
  source: string;
  subject: string;
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3; // index of the correct option
  explanation: string;
};

/** Plain text for structured data: drop LaTeX delimiters and common commands so the text stays readable. */
export function plainSampleText(text: string): string {
  return text
    .replace(/\$\$?/g, "")
    .replace(/\\(?:d?frac)\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\(?:mathrm|operatorname|text)\{([^{}]*)\}/g, "$1")
    .replace(/\\(left|right)/g, "")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** schema.org Quiz for one set of sample questions. */
export function sampleQuizSchema(name: string, about: string, qs: PublicSampleQuestion[]) {
  return {
    "@type": "Quiz",
    name,
    about: { "@type": "Thing", name: about },
    educationalLevel: "Competitive exam preparation",
    hasPart: qs.map((q) => ({
      "@type": "Question",
      eduQuestionType: "Multiple choice",
      text: plainSampleText(q.question),
      suggestedAnswer: q.options.map((o, i) => ({ "@type": "Answer", text: plainSampleText(o), position: i + 1 })),
      acceptedAnswer: { "@type": "Answer", text: plainSampleText(q.options[q.answer]), position: q.answer + 1 },
      answerExplanation: { "@type": "Comment", text: plainSampleText(q.explanation) },
    })),
  };
}
