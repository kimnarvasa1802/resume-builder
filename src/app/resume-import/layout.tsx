import { pageMetadata } from "lib/seo";

export const metadata = pageMetadata(
  "/resume-import",
  "Import a Resume From PDF or JSON Resume",
  "Import an existing resume PDF or a JSON Resume file into the builder, or start from scratch. Everything stays in your browser."
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
