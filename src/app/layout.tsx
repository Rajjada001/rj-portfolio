import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Public_Sans } from "next/font/google";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import { RevealObserver } from "@/components/RevealObserver";
import { contact, profile } from "@/content/resume";
import { SITE_URL } from "@/lib/site";

// Big Shoulders (display, the board's lettering), Public Sans (reading), JetBrains Mono (data labels in the demos).
// Next can't derive fallback metrics for Big Shoulders, so globals.css defines one: Arial scaled to
// the same advance widths, so headlines wrap identically before and after the font arrives (no shift).
// The display face is one static cut (900, optical size 72, Latin): 14 KB instead of the 58 KB
// variable font. See src/app/fonts/README.md.
const display = localFont({
  src: "./fonts/big-shoulders-900-opsz72-latin.woff2",
  weight: "900",
  variable: "--font-lab-display",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Big Shoulders Fallback", "sans-serif"],
});
const body = Public_Sans({ subsets: ["latin"], variable: "--font-lab-text", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-jbmono", display: "swap", preload: false });

const title = "Nagaraju Jada — Senior Software Engineer (Java, Kafka, Spring)";
const description =
  "Senior Software Engineer in Tampa, FL. I build event-driven Kafka and Spring Boot systems that move millions of transactions a day, reactive Spring WebFlux services, and the React front ends on top.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "profile", title, description, url: "/", images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export const viewport: Viewport = { themeColor: "#101113" };

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Senior Software Engineer",
  address: { "@type": "PostalAddress", addressLocality: "Tampa", addressRegion: "FL", addressCountry: "US" },
  email: `mailto:${contact.email}`,
  sameAs: [contact.linkedin, contact.github],
  knowsAbout: ["Java", "Spring Boot", "Spring WebFlux", "Apache Kafka", "Event-driven architecture", "React"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      {/* suppressHydrationWarning: browser extensions stamp attributes on <body> before React loads */}
      <body className="lab" suppressHydrationWarning>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-(--l-yellow) focus:px-5 focus:py-3 focus:font-bold focus:text-(--l-bg)">
          Skip to content
        </a>
        {children}
        <RevealObserver />
        {/* structured data lives in <body>: extensions inject scripts into <head>, which made React's
            hydration of a head <script> mismatch in development */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </body>
    </html>
  );
}
