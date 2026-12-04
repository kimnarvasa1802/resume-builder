import { test, expect } from "@playwright/test";
import { openAllSections } from "./helpers";

const label = (page: import("@playwright/test").Page, name: string) => page.getByLabel(name, { exact: true });

test("resume checker scores the resume and updates as you fix things", async ({ page }) => {
  await openAllSections(page);
  const score = page.getByTestId("resume-score");
  const before = Number((await score.innerText()).split("/")[0]);
  await page.getByText("Check your resume").click();
  const toImprove = page.getByRole("list", { name: "Things to improve" });
  await expect(toImprove).toContainText("Your name is at the top");
  await label(page, "Name").fill("Jane Tester");
  await label(page, "Email").fill("jane@example.com");
  await expect(toImprove).not.toContainText("Your name is at the top");
  await expect.poll(async () => Number((await score.innerText()).split("/")[0])).toBeGreaterThan(before);
});

test("example bullets: guessed from the job title, added in one click, placeholders flagged", async ({ page }) => {
  await openAllSections(page);
  await label(page, "Company").fill("Acme");
  await label(page, "Job Title").fill("Shopify Developer");
  await page.locator("summary", { hasText: "Example bullets" }).first().click();
  await expect(page.getByRole("combobox").first()).toHaveValue("Web developer (Shopify, WordPress)");
  const add = page.getByRole("button", { name: /^Add: Built \[number\] Shopify/ });
  await add.click();
  await expect(page.getByRole("button", { name: /^Added: Built \[number\] Shopify/ })).toBeDisabled();
  await expect(page.locator('[contenteditable="true"]').first()).toContainText("Built [number] Shopify");
  await page.getByText("Check your resume").click();
  await expect(page.getByRole("list", { name: "Things to improve" })).toContainText("No [placeholders] left");
});

test("undo, redo and start over (which can be undone)", async ({ page }) => {
  await openAllSections(page);
  const undo = page.getByRole("button", { name: "Undo" });
  await expect(undo).toBeDisabled();
  await label(page, "Name").fill("Jane Tester");
  await page.waitForTimeout(1200); // a pause ends the undo step
  await label(page, "Name").fill("Jane Tester-Smith");
  await undo.click();
  await expect(label(page, "Name")).toHaveValue("Jane Tester");
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(label(page, "Name")).toHaveValue("Jane Tester-Smith");

  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Yes, clear it" }).click();
  await expect(label(page, "Name")).toHaveValue("");
  await undo.click();
  await expect(label(page, "Name")).toHaveValue("Jane Tester-Smith");

  // Keyboard shortcut works outside text fields
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Yes, clear it" }).click();
  await page.locator("body").click({ position: { x: 5, y: 300 } });
  await page.keyboard.press("Control+z");
  await expect(label(page, "Name")).toHaveValue("Jane Tester-Smith");
});

test("start over survives a reload (saved in the browser)", async ({ page }) => {
  await openAllSections(page);
  await label(page, "Name").fill("Temporary Name");
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Yes, clear it" }).click();
  await page.reload();
  await expect(label(page, "Name")).toHaveValue("");
});

test("copy as plain text puts a readable resume on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openAllSections(page);
  await label(page, "Name").fill("Jane Tester");
  await label(page, "Company").fill("Acme");
  await label(page, "Job Title").fill("Engineer");
  await page.getByRole("button", { name: "Copy text" }).click();
  await expect(page.getByText("Copied").first()).toBeAttached();
  // Windows turns line breaks into CRLF on the clipboard
  const text = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
  expect(text).toContain("Jane Tester");
  expect(text).toContain("WORK EXPERIENCE\nEngineer | Acme");
});

test("page count shows how long the PDF is", async ({ page }) => {
  await openAllSections(page);
  await label(page, "Name").fill("Jane Tester");
  await expect(page.getByTestId("page-count")).toHaveText("1 page");
});
