import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openAllSections } from "./helpers";

// Automated accessibility check (WCAG 2.1 A/AA rules) on every page
for (const path of ["/", "/resume-builder", "/resume-import", "/resume-parser", "/templates", "/cover-letter"]) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("iframe") // the resume preview is a picture of the PDF, checked by the PDF tests
      .analyze();
    const summary = violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join("\n    ")}`
    );
    expect(summary, summary.join("\n")).toEqual([]);
  });
}

test("sections can be reordered with the keyboard only", async ({ page }) => {
  await openAllSections(page);
  const headings = page.getByLabel("Section heading (editable)");
  await expect(headings.first()).toHaveValue("WORK EXPERIENCE");
  // Tab from the work experience heading to its "Move down" button, then press Enter
  await headings.first().focus();
  const moveDown = page.getByRole("button", { name: "Move down" }).first();
  for (let i = 0; i < 5 && !(await moveDown.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(moveDown).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(headings.nth(0)).toHaveValue("EDUCATION");
  await expect(headings.nth(1)).toHaveValue("WORK EXPERIENCE");
});

test("resume color swatches are labelled toggle buttons", async ({ page }) => {
  await openAllSections(page);
  const swatches = page.getByRole("button", { name: /^Resume color #/ });
  expect(await swatches.count()).toBeGreaterThan(5);
  const red = page.getByRole("button", { name: "Resume color #ef4444" });
  await red.focus();
  await page.keyboard.press("Enter");
  await expect(red).toHaveAttribute("aria-pressed", "true");
});
