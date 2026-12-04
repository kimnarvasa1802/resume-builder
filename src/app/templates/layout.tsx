import { pageMetadata } from "lib/seo";

export const metadata = pageMetadata(
  "/templates",
  "Free Resume Templates That Pass ATS Checks",
  "Five free resume templates, all single-column and tested to be readable by applicant tracking systems. Pick one, choose any color and start writing. No sign-up."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
