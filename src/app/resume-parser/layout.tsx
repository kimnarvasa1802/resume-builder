import { pageMetadata } from "lib/seo";

export const metadata = pageMetadata(
  "/resume-parser",
  "Resume Parser: See What ATS Software Reads",
  "Upload a resume PDF and see what applicant tracking systems (ATS) can read from it: name, contact details, work history, education and skills. Runs in your browser."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
