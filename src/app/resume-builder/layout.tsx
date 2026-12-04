import { pageMetadata } from "lib/seo";

export const metadata = pageMetadata(
  "/resume-builder",
  "Edit Your Resume With a Live PDF Preview",
  "Write your resume with a live PDF preview, check it with the resume checker, match it to a job description and download an ATS-friendly PDF. Free, private, no sign-up."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
