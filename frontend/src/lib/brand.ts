/** Canonical founder credentials. Use these everywhere so the claim never drifts. */
export const FOUNDER = {
  name: "Rohit Kumar",
  shortName: "Rohit",
  photo: "/images/rohit-kumar.jpg",
  credentials: [
    { label: "IIT Kanpur", detail: "Graduate" },
    { label: "AIR 163", detail: "UPSC CAPF AC" },
    { label: "CDS written ×4", detail: "Qualified four times" },
  ],
  line: "IIT Kanpur · UPSC CAPF AC AIR 163 · CDS written ×4",
} as const;
