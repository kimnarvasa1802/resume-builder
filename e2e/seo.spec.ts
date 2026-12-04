import { test, expect } from "@playwright/test";

const PAGES = ["/", "/resume-builder", "/resume-import", "/resume-parser", "/templates", "/cover-letter"];
const SITE = "https://resume.kimpose.com";

for (const path of PAGES) {
  test(`${path} has its own title, description, canonical URL and share tags`, async ({ page }) => {
    await page.goto(path);
    const meta = (sel: string) => page.locator(sel).first().getAttribute("content");
    const title = await page.title();
    expect(title.length).toBeGreaterThan(15);
    expect(title.length).toBeLessThanOrEqual(70);
    const description = await meta('meta[name="description"]');
    expect(description?.length).toBeGreaterThan(70);
    expect(description?.length).toBeLessThanOrEqual(170);
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(SITE + (path === "/" ? "" : path));
    expect(await meta('meta[property="og:image"]')).toBe(SITE + "/og.png");
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    expect(await page.locator("h1").count()).toBeGreaterThanOrEqual(1);
  });
}

test("titles and descriptions are unique per page", async ({ page }) => {
  const seen = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    const key = (await page.title()) + "|" + (await page.locator('meta[name="description"]').getAttribute("content"));
    expect(seen.has(key), `duplicate on ${path}`).toBe(false);
    seen.add(key);
  }
});

test("home page has valid WebApplication and FAQPage structured data matching the visible FAQ", async ({ page }) => {
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const data = blocks.map((b) => JSON.parse(b));
  expect(data.map((d) => d["@type"]).sort()).toEqual(["FAQPage", "WebApplication"]);
  const faq = data.find((d) => d["@type"] === "FAQPage");
  for (const q of faq.mainEntity) await expect(page.getByRole("heading", { name: q.name })).toBeVisible();
});

test("sitemap, robots.txt, llms.txt and share image are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of PAGES) expect(sitemap).toContain(`<loc>${SITE}${path}</loc>`);
  expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect((await request.get("/llms.txt")).status()).toBe(200);
  const og = await request.get("/og.png");
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toBe("image/png");
});
