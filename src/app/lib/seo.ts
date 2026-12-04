import type { Metadata } from "next";

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Resume Builder: a resume being written next to its live PDF preview",
};

/**
 * Full metadata for one page. Next.js replaces (doesn't merge) a parent's openGraph
 * when a page sets its own, so every page repeats the shared fields here.
 */
export const pageMetadata = (path: string, title: string, description: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: "Resume Builder",
    url: path,
    title,
    description,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
});
