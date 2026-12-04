import "globals.css";
import type { Metadata, Viewport } from "next";
import { SITE_URL } from "lib/constants";
import { OG_IMAGE } from "lib/seo";
import { TopNavBar } from "components/TopNavBar";
import { Footer } from "components/Footer";
import { Libre_Caslon_Text, Public_Sans } from "next/font/google";

// Self-hosted at build time by next/font (no requests to Google at runtime)
const display = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});
const ui = Public_Sans({ subsets: ["latin"], variable: "--font-ui" });

const DESCRIPTION =
  "Free resume builder in your browser: ATS-friendly PDFs, a resume checker, job description keyword match and JSON Resume import/export. No sign-up.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Free ATS-Friendly Resume Builder, No Sign-Up | Resume Builder",
    template: "%s | Resume Builder",
  },
  description: DESCRIPTION,
  applicationName: "Resume Builder",
  authors: [{ name: "Kim Gabriel", url: "https://portfolio.kimpose.com" }],
  keywords: ["resume builder", "free resume builder", "ATS resume", "resume checker", "resume parser", "JSON Resume", "CV maker"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Resume Builder",
    title: "Free ATS-Friendly Resume Builder, No Sign-Up",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0E1525", colorScheme: "dark" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable}`}>
      <head>
        {/* Plain link: the bundler can't resolve a CSS @import of a public/ file */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/fonts/fonts.css" />
      </head>
      <body>
        <TopNavBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
