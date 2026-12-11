import type { Metadata } from "next";
import { AIChatBot } from "@/components/AIChatBot";
import { IntroGate } from "@/components/IntroGate";
import { SmoothScroll } from "@/components/luxury/SmoothScroll";
import { ScrollProgress } from "@/components/luxury/ScrollProgress";
import { AmbientBackground } from "@/components/luxury/AmbientBackground";
import { CustomCursor } from "@/components/luxury/CustomCursor";
import { FilmGrain } from "@/components/luxury/FilmGrain";
import "./globals.css";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap";

const SITE_URL = "https://ranasummar.vercel.app";
const heroImageUrl = "/images/mine.png";

const seoDescription =
  "Rana Summar (M. Summar Usman Nasir) — Software Engineer & Full-Stack AI Developer specializing in autonomous AI agents, LLM architectures, Next.js, and FastAPI. Building production-grade intelligent systems.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Rana Summar | Software Engineer & AI Systems Developer",
  description: seoDescription,
  applicationName: "Rana Summar",
  appleWebApp: {
    title: "Rana Summar",
    capable: true,
    statusBarStyle: "black-translucent",
  },
  keywords: [
    "Rana Summar",
    "M. Summar Usman Nasir",
    "Summar Rajpoot",
    "Rana Summar Rajpoot",
    "ranasummar",
    "Software Engineer",
    "Full-Stack AI Developer",
    "AI Engineer Pakistan",
    "Next.js developer",
    "FastAPI developer",
    "LangChain developer",
    "LangGraph AI agents",
    "freelance software engineer",
  ],
  authors: [{ name: "Rana Summar", url: SITE_URL }],
  creator: "Rana Summar",
  publisher: "Rana Summar",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Rana Summar | Software Engineer & AI Systems Developer",
    description: seoDescription,
    url: `${SITE_URL}/`,
    siteName: "Rana Summar",
    images: [
      {
        url: heroImageUrl,
        width: 1122,
        height: 1402,
        alt: "Rana Summar — Software Engineer & AI Developer",
      },
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rana Summar | Software Engineer & AI Systems Developer",
    description: seoDescription,
    images: [heroImageUrl],
    creator: "@RanaSummar4",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Rana Summar",
  alternateName: ["Rana Summar Portfolio", "M. Summar Usman Nasir", "Summar Rajpoot", "Rana Summar Rajpoot"],
  url: `${SITE_URL}/`,
  inLanguage: "en-US",
  publisher: {
    "@id": `${SITE_URL}/#person`,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Rana Summar",
  alternateName: ["M. Summar Usman Nasir", "Summar Rajpoot", "Rana Summar Rajpoot", "ranasummar"],
  url: `${SITE_URL}/`,
  image: `${SITE_URL}${heroImageUrl.replace(/%20/g, " ")}`,
  jobTitle: "Software Engineer & AI Developer",
  description:
    "Software Engineer and AI Systems Developer specializing in autonomous agents, LLM pipelines, Next.js, and FastAPI.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hafizabad",
    addressCountry: "PK",
  },
  sameAs: [
    "https://github.com/SummarRajpoot",
    "https://www.linkedin.com/in/rana-summar-295a1a262/",
    "https://www.fiverr.com/rana_summar",
    "https://www.upwork.com/freelancers/ranasummar",
    "https://x.com/RanaSummar4",
    "https://www.facebook.com/rana.summar.756",
    "https://www.instagram.com/ranasummar_0/",
    "https://www.youtube.com/@ranasummar_0",
  ],
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      name: "AMD Developer Hackathon: ACT III",
      credentialCategory: "certificate",
      recognizedBy: {
        "@type": "Organization",
        name: "lablab.ai (NativelyAI)",
      },
      dateCreated: "2026-10-18",
      url: `${SITE_URL}/certificates/AMD_Developer_Hackathon__ACT_III-certificate.pdf`,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#040B14] text-[#F8FAFC] relative selection:bg-[#A5C8F0]/25 selection:text-[#CBE2FC]">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var q=new URLSearchParams(location.search);var f=q.get("intro")==="1"||q.get("intro")==="true";if(!f&&sessionStorage.getItem("introSeen")==="true")document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
        <IntroGate>
          <SmoothScroll />
          <ScrollProgress />
          <AmbientBackground />
          <CustomCursor />
          <FilmGrain />
          {children}
          <AIChatBot />
        </IntroGate>
      </body>
    </html>
  );
}
