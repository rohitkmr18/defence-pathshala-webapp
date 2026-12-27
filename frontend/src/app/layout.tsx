import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { learnMode } from "@/lib/learn/mode";
import { capfP2Rollout } from "@/lib/capf-p2-rollout";
import { SOCIAL_CHANNELS } from "@/lib/social-links";
import { founderSchema } from "@/lib/founders";
import WhatsNewDialog from "@/components/common/WhatsNewDialog";
import WelcomeCoinsNotice from "@/components/wallet/WelcomeCoinsNotice";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.defencepathshala.in"),

  title: {
    default: "Defence Pathshala | CDS, NDA & CAPF PYQs, AFCAT Mocks, Current Affairs",
    template: "%s | Defence Pathshala",
  },

  description:
    "Practise official CDS, NDA and CAPF (AC) previous year questions topic-wise, attempt AFCAT full mocks, and read daily current affairs for defence exams, with detailed performance analysis.",

  keywords: [
    "CDS PYQ",
    "NDA PYQ",
    "NDA Previous Year Questions",
    "CAPF Previous Year Questions",
    "Defence Pathshala",
    "CDS Mock Test",
    "AFCAT Mock Test",
    "Defence Current Affairs",
    "CAPF AC Preparation",
    "UPSC CAPF",
    "Defence Exams",
    "PYQ Analysis",
  ],

  openGraph: {
    type: "website",
    url: "https://www.defencepathshala.in",
    title: "Defence Pathshala | CDS, NDA, CAPF & AFCAT preparation",
    description:
      "Official CDS, NDA and CAPF previous year questions, AFCAT full mocks and daily current affairs, with detailed performance analysis.",
    siteName: "Defence Pathshala",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Defence Pathshala",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Defence Pathshala | CDS, NDA, CAPF & AFCAT preparation",
    description:
      "CDS, NDA & CAPF PYQs • AFCAT mocks • Daily current affairs",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  manifest: "/manifest.webmanifest",

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "apple-touch-icon-precomposed",
        url: "/apple-icon.png",
      },
    ],
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Defence Pathshala",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#2563EB",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overscroll-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              "@id": "https://www.defencepathshala.in/#organization",
              name: "Defence Pathshala",
              url: "https://www.defencepathshala.in",
              logo: "https://www.defencepathshala.in/logo.png",
              image: "https://www.defencepathshala.in/og-image.png",
              description:
                "Online preparation platform for Indian defence exams: CDS, NDA and CAPF AC previous year questions, mock tests for CDS, NDA, CAPF AC and AFCAT, science courses and daily current affairs.",
              slogan: "Learn | Prepare | Serve",
              sameAs: SOCIAL_CHANNELS.map((channel) => channel.href),
              founder: founderSchema(),
              knowsAbout: [
                "CDS Preparation",
                "NDA Preparation",
                "CAPF AC Preparation",
                "AFCAT Preparation",
                "Previous Year Questions",
                "Current Affairs",
              ],
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": "https://www.defencepathshala.in/#website",
              publisher: { "@id": "https://www.defencepathshala.in/#organization" },
              name: "Defence Pathshala",
              url: "https://www.defencepathshala.in",
            }),
          }}
        />
        {children}
        <WelcomeCoinsNotice />
        {learnMode() === "live" && process.env.LEARN_LIVE_CHECKOUT_ENABLED === "true" && capfP2Rollout() === "public" && <WhatsNewDialog />}
        {process.env.VERCEL_ENV === "production" && <GoogleAnalytics gaId="G-22KSG5GLDT" />}
      </body>
    </html>
  );
}