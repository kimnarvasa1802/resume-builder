import { pageMetadata } from "lib/seo";

export const metadata = pageMetadata(
  "/cover-letter",
  "Free Cover Letter Builder That Matches Your Resume",
  "Write a cover letter with a live PDF preview, in the same template and color as your resume. Start from an example. Free, private, no sign-up."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
