import type { Page } from "@playwright/test";
import fs from "node:fs";

/** Open the builder with every section on one page (the builder opens step by step) */
export const openAllSections = async (page: Page) => {
  await page.goto("/resume-builder");
  await page.getByRole("button", { name: "All sections" }).click();
};

/** All text in a PDF, in the order hiring software reads it */
export const pdfText = async (file: string) => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)) }).promise;
  const parts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent();
    for (const item of items) if ("str" in item && item.str.trim()) parts.push(item.str);
  }
  return parts.join("\n");
};
