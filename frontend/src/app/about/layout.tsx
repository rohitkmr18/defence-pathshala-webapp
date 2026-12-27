import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = pageMetadata({
  title: "About Us | The Team Behind Defence Pathshala",
  description:
    "Who builds Defence Pathshala, how decoded PYQs, mocks and debriefs help CDS, AFCAT, NDA and CAPF aspirants, and how to reach us for doubts.",
  path: "/about",
  image: "/og/home.jpg",
});

/** A public page like the homepage: the same header and footer, and no app sidebar. */
export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
