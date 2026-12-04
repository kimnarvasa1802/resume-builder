import { createContext, useContext } from "react";

/**
 * Resume templates. Every template is single-column, so applicant tracking
 * systems read the text in order (each one is covered by the PDF round-trip test).
 * A template only changes presentation: it never adds, drops or reorders content.
 */
export type TemplateId = "modern" | "classic" | "banner" | "minimal" | "compact";

export interface TemplateStyle {
  id: TemplateId;
  /** Shown in the picker and the gallery */
  name: string;
  note: string;
  description: string;
  /** false: black and white, the resume color is ignored */
  colored: boolean;
  /** A thin color strip along the top edge of every page */
  topBar: boolean;
  /** The name and contact block: plain, or on a tinted band across the page */
  header: "plain" | "banner";
  align: "left" | "center";
  /** bar: short color bar before the heading · underline: black rule under it ·
   *  rule: colored heading with a colored rule · caps: small spaced colored caps ·
   *  side: a color stripe at the heading's left edge */
  heading: "bar" | "underline" | "rule" | "caps" | "side";
  /** Space between sections, in the spacing scale of styles.ts */
  sectionGap: "3" | "5" | "6";
  /** Size of the name at the top, in pt */
  nameSize: number;
}

export const TEMPLATES: TemplateStyle[] = [
  {
    id: "modern",
    name: "Modern",
    note: "(color accents)",
    description: "A color strip at the top and short color bars before each heading.",
    colored: true,
    topBar: true,
    header: "plain",
    align: "left",
    heading: "bar",
    sectionGap: "5",
    nameSize: 20,
  },
  {
    id: "classic",
    name: "Classic",
    note: "(black & white)",
    description: "Black and white, centered name and underlined headings. Safe for any industry.",
    colored: false,
    topBar: false,
    header: "plain",
    align: "center",
    heading: "underline",
    sectionGap: "5",
    nameSize: 20,
  },
  {
    id: "banner",
    name: "Banner",
    note: "(tinted header)",
    description: "Your name and contact details on a tinted band, with colored headings and rules.",
    colored: true,
    topBar: false,
    header: "banner",
    align: "left",
    heading: "rule",
    sectionGap: "5",
    nameSize: 20,
  },
  {
    id: "minimal",
    name: "Minimal",
    note: "(airy, quiet)",
    description: "Lots of white space, small spaced-out headings and color only where it counts.",
    colored: true,
    topBar: false,
    header: "plain",
    align: "left",
    heading: "caps",
    sectionGap: "6",
    nameSize: 26,
  },
  {
    id: "compact",
    name: "Compact",
    note: "(fits more)",
    description: "Tighter spacing and side-striped headings, for long careers on fewer pages.",
    colored: true,
    topBar: false,
    header: "plain",
    align: "left",
    heading: "side",
    sectionGap: "3",
    nameSize: 20,
  },
];

export const getTemplate = (id: string): TemplateStyle =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

export const TemplateContext = createContext<TemplateStyle>(TEMPLATES[0]);
export const useTemplate = () => useContext(TemplateContext);

/** Mix a #rrggbb color with white: amount 0 = white, 1 = the color itself */
export const tint = (hex: string, amount: number) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#f3f4f6";
  const n = parseInt(m[1], 16);
  const mix = (c: number) => Math.round(255 - (255 - c) * amount);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};
