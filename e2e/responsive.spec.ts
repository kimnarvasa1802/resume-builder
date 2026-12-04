import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pdfText } from "./helpers";

const PAGES = ["/", "/resume-builder", "/templates", "/cover-letter", "/resume-parser", "/resume-import", "/no-such-page"];
const KOFI = "https://ko-fi.com/kimgabriel";

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${path} is ${scrollWidth}px wide`).toBeLessThanOrEqual(width);
    }
  });
}

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("menu opens, links work, closes on Escape and after navigating", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    const menu = page.getByRole("navigation", { name: "Mobile menu" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: /Support on Ko-fi/ })).toHaveAttribute("href", KOFI);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Templates" }).click();
    await expect(page).toHaveURL(/\/templates$/);
    await expect(page.getByRole("navigation", { name: "Mobile menu" })).toHaveCount(0);
  });

  test("builder: edit, switch to preview, download a PDF with real text", async ({ page }, testInfo) => {
    test.slow();
    await page.goto("/resume-builder");
    await page.getByLabel("Name", { exact: true }).fill("Jane Phone");
    await page.getByLabel("Email", { exact: true }).fill("jane@example.com");
    await expect(page.getByText("Download Resume")).toBeHidden(); // edit pane only
    await page.getByRole("button", { name: "Preview & download" }).click();
    await expect(page.getByText("Download Resume")).toBeVisible();
    await page.waitForTimeout(1500);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByText("Download Resume").click()]);
    const file = testInfo.outputPath("phone.pdf");
    await dl.saveAs(file);
    const text = await pdfText(file);
    expect(text.indexOf("Jane Phone")).toBeGreaterThanOrEqual(0);
    expect(text.indexOf("jane@example.com")).toBeGreaterThan(text.indexOf("Jane Phone"));
    // Back to editing keeps what was typed
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Jane Phone");
  });

  for (const path of ["/", "/resume-builder", "/cover-letter"]) {
    test(`${path} has no accessibility violations on a phone`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .exclude("iframe")
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});

test("footer: on content pages with the Ko-fi link, not on the full-screen editors", async ({ page }) => {
  await page.goto("/templates");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: /Ko-fi/ })).toHaveAttribute("href", KOFI);
  await expect(footer.getByRole("link", { name: /Ko-fi/ })).toHaveAttribute("rel", /noopener/);
  await footer.getByRole("link", { name: "Questions and answers" }).click();
  await expect(page).toHaveURL(/\/#faq$/);
  for (const path of ["/resume-builder", "/cover-letter"]) {
    await page.goto(path);
    await expect(page.getByRole("contentinfo")).toHaveCount(0);
  }
});

test("header: desktop nav marks the current page and has the Ko-fi link", async ({ page }) => {
  await page.goto("/cover-letter");
  const nav = page.getByRole("navigation", { name: "Site Nav Bar" });
  await expect(nav.getByRole("link", { name: "Cover letter" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("banner").getByRole("link", { name: /Support/ })).toHaveAttribute("href", KOFI);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
});
