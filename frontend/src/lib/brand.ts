/** Canonical founder credentials. Use these everywhere so the claim never drifts. */
export const FOUNDER = {
  name: "Rohit Kumar",
  shortName: "Rohit",
  /** Camo field portrait (hero founder strip). */
  photo: "/images/rohit-kumar.jpg",
  /** Khaki service-dress portrait, as in the eBooks (founder section). */
  photoKhaki: "/images/rohit-kumar-khaki.jpg",
  credentials: [
    { label: "IIT Kanpur", detail: "Graduate" },
    { label: "AIR 163", detail: "UPSC CAPF AC" },
    { label: "CDS written ×4", detail: "Qualified four times" },
  ],
  line: "IIT Kanpur · UPSC CAPF AC AIR 163 · CDS written ×4",
  /** Rohit's note to aspirants: the landing-page founder section and the About page both show it. */
  message: {
    headline: "I built the system I wish I had.",
    paragraphs: [
      "I prepared for these exams the way most aspirants do: piles of past papers, guesswork about what really mattered, and mock scores that told me how I did but never why.",
      "IIT Kanpur taught me to trust data over instinct. Service in uniform taught me that preparation is a drill, run with discipline and reviewed honestly after every attempt. Defence Pathshala brings the two together: every PYQ decoded, every mock debriefed, every next step made clear.",
    ],
    closing: "PYQ practice stays free, and your first full mock is on us, because the next officer should not need coaching fees to prepare like one.",
  },
} as const;
