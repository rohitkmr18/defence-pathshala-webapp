/** The two people behind Defence Pathshala, as the About page, the homepage and the site's structured data name them. */
export const FOUNDERS = [
  {
    id: "rohit",
    name: "Rohit Kumar",
    role: "Co-founder",
    focus: "Exam method · Question analysis",
    body: "The exam mind behind the method. He decoded the previous-year papers that the question bank, mocks and debriefs are built on.",
    photo: "/team/rohit-face.webp",
    chips: ["IIT Kanpur", "CAPF AC · AIR 163", "CDS written × 4"],
  },
  {
    id: "muskan",
    name: "Muskan Kaim",
    role: "Co-founder",
    focus: "Business · Marketing · Growth",
    body: "Runs Defence Pathshala day to day: the community, partnerships and the way DP reaches aspirants across the country.",
    photo: "/team/muskan-face.webp",
    chips: ["Operations", "Community", "Partnerships"],
  },
] as const;

const SITE = "https://www.defencepathshala.in";
/** Only what the About page says in words. */
export const founderSchema = () => FOUNDERS.map((f) => ({
  "@type": "Person",
  "@id": `${SITE}/about#${f.id}`,
  name: f.name,
  jobTitle: f.role,
  url: `${SITE}/about`,
  worksFor: { "@id": `${SITE}/#organization` },
  ...(f.id === "rohit" ? { alumniOf: { "@type": "CollegeOrUniversity", name: "IIT Kanpur" } } : {}),
}));
