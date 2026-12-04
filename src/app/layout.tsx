import "globals.css";
import { TopNavBar } from "components/TopNavBar";
import { Libre_Caslon_Text, Public_Sans } from "next/font/google";

// Self-hosted at build time by next/font (no requests to Google at runtime)
const display = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});
const ui = Public_Sans({ subsets: ["latin"], variable: "--font-ui" });

export const metadata = {
  title: "Resume Builder - Free, Private, ATS-Friendly Resumes",
  description:
    "Free open-source resume builder that runs in your browser: ATS-friendly PDFs, JSON Resume import/export, job description keyword match and a resume parser. Based on OpenResume.",
};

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
      </body>
    </html>
  );
}
