import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

// Fails the test on any uncaught error in the page
const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};

const pdfText = async (file: string) => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)) }).promise;
  const parts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent();
    for (const item of items) if ("str" in item && item.str.trim()) parts.push(item.str);
  }
  return parts.join("\n");
};

for (const path of ["/", "/resume-builder", "/resume-import", "/resume-parser"]) {
  test(`${path} loads without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}

test("downloaded PDF has real text in reading order, and the parser reads it back", async ({ page }, testInfo) => {
  const errors = trackErrors(page);
  await page.goto("/resume-builder");
  await page.getByLabel("Name", { exact: true }).fill("Jane Tester");
  await page.getByLabel("Email", { exact: true }).fill("jane.tester@example.com");
  await page.getByLabel("Phone", { exact: true }).fill("(555) 123-4567");
  await page.getByLabel("Location", { exact: true }).fill("Austin, TX");
  await page.getByLabel("Company", { exact: true }).fill("Acme Corp");
  await page.getByLabel("Job Title", { exact: true }).fill("Software Engineer");
  await page.getByLabel("School", { exact: true }).fill("State University");
  await page.getByLabel("Degree & Major", { exact: true }).fill("Bachelor of Science in Computer Science");

  // The download link points at a PDF blob that regenerates after edits; wait for it to settle
  await page.waitForTimeout(1500);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("Download Resume").click(),
  ]);
  const file = testInfo.outputPath("resume.pdf");
  await download.saveAs(file);

  // 1. The PDF has a text layer (what hiring software reads), in the right order
  const text = await pdfText(file);
  const order = ["Jane Tester", "jane.tester@example.com", "Acme Corp", "Software Engineer", "State University", "Bachelor of Science in Computer Science"];
  const positions = order.map((s) => text.indexOf(s));
  expect(positions, `PDF text was:\n${text}`).not.toContain(-1);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));

  // 2. Round trip: the app's own parser reads the downloaded resume (upstream issue #145)
  await page.goto("/resume-parser");
  const value = (label: string) => page.locator(`tr:has(th:text-is("${label}")) td`).first();
  // Upload right away: the example still parsing must not overwrite our result
  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(value("Name")).toHaveText("Jane Tester");
  await expect(value("Email")).toHaveText("jane.tester@example.com");
  await expect(value("Company")).toHaveText("Acme Corp");
  await expect(value("Job Title")).toHaveText("Software Engineer");
  await expect(value("School")).toHaveText("State University");
  expect(errors).toEqual([]);
});
