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
  await page.getByLabel("Location", { exact: true }).first().fill("Austin, TX"); // profile; jobs have one too
  await page.getByLabel("Websites", { exact: true }).fill("janetester.dev, github.com/jane");
  await page.getByLabel("Company", { exact: true }).fill("Acme Corp");
  await page.getByLabel("Location", { exact: true }).nth(1).fill("Remote"); // job location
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
  const order = ["Jane Tester", "jane.tester@example.com", "janetester.dev", "github.com/jane", "Acme Corp", "Remote", "Software Engineer", "State University", "Bachelor of Science in Computer Science"];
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

test("Export JSON, then import it back on a fresh browser", async ({ page, browser }, testInfo) => {
  await page.goto("/resume-builder");
  await page.getByLabel("Name", { exact: true }).fill("Jane Tester");
  await page.getByLabel("Company", { exact: true }).fill("Acme Corp");
  await page.getByLabel("Date", { exact: true }).first().fill("Jun 2022 - Present");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const file = testInfo.outputPath("resume.json");
  await download.saveAs(file);
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  expect(json.basics.name).toBe("Jane Tester");
  expect(json.work[0]).toMatchObject({ name: "Acme Corp", startDate: "2022-06" });

  // A new browser context has empty localStorage, like a different computer
  const fresh = await browser.newPage();
  await fresh.goto("/resume-import");
  await fresh.locator('input[type="file"]').setInputFiles(file);
  await fresh.getByRole("button", { name: /Import and continue/i }).click();
  await fresh.waitForURL("**/resume-builder");
  await expect(fresh.getByLabel("Name", { exact: true })).toHaveValue("Jane Tester");
  await expect(fresh.getByLabel("Company", { exact: true })).toHaveValue("Acme Corp");
  await expect(fresh.getByLabel("Date", { exact: true }).first()).toHaveValue("Jun 2022 - Present");
  await fresh.close();
});

test("importing a JSON file that isn't a resume shows an error", async ({ page }, testInfo) => {
  const file = testInfo.outputPath("not-a-resume.json");
  fs.writeFileSync(file, JSON.stringify({ hello: "world" }));
  await page.goto("/resume-import");
  await page.locator('input[type="file"]').setInputFiles(file);
  await page.getByRole("button", { name: /Import and continue/i }).click();
  await expect(page.getByRole("alert").filter({ hasText: "isn't a JSON Resume" })).toBeVisible();
  expect(page.url()).toContain("/resume-import");
});

test("multi-page PDF: every page has top and bottom margins, and jobs are not split (upstream #13, #65, #132)", async ({ page }, testInfo) => {
  const jobs = [...Array(9)].map((_, i) => ({
    company: `Company ${i + 1}`,
    jobTitle: `Engineer ${i + 1}`,
    date: "Jan 2020 - Present",
    descriptions: [...Array(5)].map((_, b) => `Job ${i + 1} achievement ${b + 1}: shipped a feature that improved an important metric for customers.`),
  }));
  const resume = {
    profile: { name: "Long Resume", email: "long@example.com", phone: "", url: "", summary: "", location: "" },
    workExperiences: jobs,
    educations: [{ school: "State University", degree: "BS", date: "2019", gpa: "", descriptions: [] }],
    projects: [{ project: "", date: "", descriptions: [] }],
    skills: { featuredSkills: [...Array(6)].map(() => ({ skill: "", rating: 4 })), descriptions: [] },
    custom: { descriptions: [] },
  };
  await page.addInitScript((state) => localStorage.setItem("open-resume-state", state), JSON.stringify({ resume }));
  await page.goto("/resume-builder");
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Long Resume");
  await page.waitForTimeout(2000);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByText("Download Resume").click()]);
  const file = testInfo.outputPath("long.pdf");
  await download.saveAs(file);

  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)) }).promise;
  expect(pdf.numPages).toBeGreaterThanOrEqual(2);
  const pageOf = new Map<string, number>();
  const MIN_MARGIN = 20; // pt; page 1 starts ~22pt down by design (theme bar + name)
  for (let p = 1; p <= pdf.numPages; p++) {
    const pg = await pdf.getPage(p);
    const height = pg.getViewport({ scale: 1 }).height;
    const items = (await pg.getTextContent()).items.filter((i): i is typeof i & { str: string; transform: number[]; height: number } => "str" in i && i.str.trim() !== "");
    for (const i of items) pageOf.set(i.str, p);
    const top = Math.min(...items.map((i) => height - i.transform[5] - i.height));
    const bottom = Math.min(...items.map((i) => i.transform[5]));
    expect(top, `top margin on page ${p}`).toBeGreaterThanOrEqual(MIN_MARGIN);
    expect(bottom, `bottom margin on page ${p}`).toBeGreaterThanOrEqual(MIN_MARGIN);
  }
  for (let j = 1; j <= jobs.length; j++) {
    const first = pageOf.get(`Company ${j}`);
    const last = Array.from(pageOf.entries()).find(([s]) => s.startsWith(`Job ${j} achievement 5`))?.[1];
    expect(first, `Company ${j} found`).toBeDefined();
    expect(last, `job ${j} on one page`).toBe(first);
  }
});

test("job description match shows found and missing keywords, and updates as you type", async ({ page }) => {
  await page.goto("/resume-builder");
  await page.getByLabel("Name", { exact: true }).fill("Jane Tester");
  await page.getByLabel("Job Title", { exact: true }).fill("React developer");
  await page.getByText("Match a job description").click();
  await page.getByLabel("Job description").fill("We need React and GraphQL. React daily. GraphQL APIs. Kubernetes.");
  const missing = page.getByRole("list", { name: /Missing/ });
  await expect(page.getByRole("list", { name: "Found" })).toContainText("react");
  await expect(missing).toContainText("graphql");
  await expect(missing).toContainText("kubernete"); // plural "s" is normalised away
  await page.getByLabel("Job Title", { exact: true }).fill("React and GraphQL developer");
  await expect(page.getByRole("list", { name: "Found" })).toContainText("graphql");
  await expect(missing).not.toContainText("graphql");
});

test("Classic template: selectable, keeps a clean text layer", async ({ page }, testInfo) => {
  await page.goto("/resume-builder");
  await page.getByLabel("Name", { exact: true }).fill("Jane Classic");
  await page.getByLabel("Company", { exact: true }).fill("Acme Corp");
  const classic = page.getByRole("button", { name: /Classic/ });
  await classic.press("Enter"); // keyboard works too
  await expect(classic).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(1500);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByText("Download Resume").click()]);
  const file = testInfo.outputPath("classic.pdf");
  await download.saveAs(file);
  const text = await pdfText(file);
  expect(text.indexOf("Jane Classic")).toBeGreaterThanOrEqual(0);
  expect(text.indexOf("Acme Corp")).toBeGreaterThan(text.indexOf("Jane Classic"));
});

test.describe("Chinese resume (browser language zh-CN)", () => {
  test.use({ locale: "zh-CN" });
  test("the compressed Chinese font (WOFF) renders into a PDF with real text", async ({ page }, testInfo) => {
    const settings = { fontFamily: "NotoSansSC" };
    await page.addInitScript((s) => localStorage.setItem("open-resume-state", s), JSON.stringify({ settings }));
    await page.goto("/resume-builder");
    await page.getByLabel("Name", { exact: true }).fill("张伟");
    await page.getByLabel("Company", { exact: true }).fill("阿里巴巴");
    await page.waitForTimeout(3000); // ~10 MB font to load
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.getByText("Download Resume").click()]);
    const file = testInfo.outputPath("zh.pdf");
    await download.saveAs(file);
    const text = await pdfText(file);
    expect(text).toContain("张");
    expect(text).toContain("阿里巴巴");
    expect(fs.readFileSync(file).toString("latin1")).toMatch(/NotoSansSC/); // the font really is embedded
  });
});
