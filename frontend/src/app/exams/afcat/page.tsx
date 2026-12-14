import type { Metadata } from "next";
import AfcatExamGuide from "@/components/public/AfcatExamGuide";

// A static segment, so it takes precedence over the database-driven /exams/[exam] route.
export const metadata: Metadata = {
  title: "AFCAT Exam Guide: Eligibility, Age Limit, Pattern & Syllabus",
  description: "AFCAT exam guide: AFCAT 01/2027 dates, age limit, eligibility, exam pattern, negative marking, syllabus and AFSB selection, with official Indian Air Force links.",
  alternates: { canonical: "https://www.defencepathshala.in/exams/afcat" },
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  openGraph: {
    type: "website",
    url: "https://www.defencepathshala.in/exams/afcat",
    siteName: "Defence Pathshala",
    title: "AFCAT Exam Guide: Eligibility, Age Limit, Pattern & Syllabus",
    description: "AFCAT 01/2027 dates, eligibility, exam pattern, syllabus and AFSB selection in one guide.",
    images: ["/og-image.png"],
  },
  twitter: { card: "summary_large_image", title: "AFCAT Exam Guide: Eligibility, Age Limit, Pattern & Syllabus", description: "AFCAT 01/2027 dates, eligibility, exam pattern, syllabus and AFSB selection.", images: ["/og-image.png"] },
};

export default function AfcatExamGuidePage() {
  return <AfcatExamGuide />;
}
