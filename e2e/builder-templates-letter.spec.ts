import { test, expect, type Page } from "@playwright/test";
import { pdfText } from "./helpers";

const label = (page: Page, name: string) => page.getByLabel(name, { exact: true });

const download = async (page: Page, linkText: string, file: string) => {
  // The download link points at a PDF blob that regenerates after edits; let it settle
  await page.waitForTimeout(1500);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByText(linkText).click()]);
  await dl.saveAs(file);
  return pdfText(file);
};

const expectInOrder = (text: string, order: string[]) => {
  const positions = order.map((s) => text.indexOf(s));
  expect(positions, `PDF text was:\n${text}`).not.toContain(-1);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
};

test("step-by-step builder: one section at a time, Next/Back, jump to any step", async ({ page }) => {
  await page.goto("/resume-builder");
  const steps = page.getByRole("navigation", { name: "Builder steps" });
  await expect(steps.getByRole("button", { name: /Contact/ })).toHaveAttribute("aria-current", "step");
  await expect(label(page, "Name")).toBeVisible();
  await expect(label(page, "Company")).toHaveCount(0); // other sections aren't shown yet

  await label(page, "Name").fill("Jane Stepper");
  await page.getByRole("button", { name: "Next: Experience" }).click();
  await expect(label(page, "Name")).toHaveCount(0);
  await label(page, "Company").fill("Acme Corp");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(label(page, "Name")).toHaveValue("Jane Stepper"); // nothing lost between steps

  await steps.getByRole("button", { name: /Design/ }).click();
  await page.getByRole("button", { name: /Banner/ }).click();
  await expect(page.getByRole("button", { name: /Banner/ })).toHaveAttribute("aria-pressed", "true");
  await steps.getByRole("button", { name: /Check & download/ }).click();
  await expect(page.getByRole("link", { name: "Write a cover letter" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Next:/ })).toHaveCount(0); // last step

  // The view choice is remembered
  await page.getByRole("button", { name: "All sections" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "All sections" })).toHaveAttribute("aria-pressed", "true");
  await expect(label(page, "Company")).toHaveValue("Acme Corp");
});

// The ATS claim covers every template: each one is downloaded and read back in order
for (const template of ["modern", "classic", "banner", "minimal", "compact"]) {
  test(`${template} template: the PDF's text reads back in order`, async ({ page }, testInfo) => {
    test.slow(); // PDF generation is slow when many browsers run at once
    const state = {
      resume: {
        profile: { name: "Jane Template", email: "jane@example.com", phone: "555-0100", url: "jane.dev", summary: "Engineer who ships", location: "Austin, TX" },
        workExperiences: [{ company: "Acme Corp", location: "Remote", jobTitle: "Software Engineer", date: "2022 - Now", descriptions: ["Cut build time by 40%"] }],
        educations: [{ school: "State University", degree: "BS Computer Science", date: "2020", gpa: "", descriptions: [] }],
      },
      settings: { template },
    };
    await page.addInitScript((s) => localStorage.setItem("open-resume-state", s), JSON.stringify(state));
    await page.goto("/resume-builder");
    const text = await download(page, "Download Resume", testInfo.outputPath(`${template}.pdf`));
    expectInOrder(text, ["Jane Template", "Engineer who ships", "jane@example.com", "Acme Corp", "Software Engineer", "Cut build time by 40%", "State University", "BS Computer Science"]);
  });
}

test("template gallery: choosing a template opens the builder with it, keeping the saved resume", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("open-resume-state", JSON.stringify({ resume: { profile: { name: "Kept Name" } } }));
      sessionStorage.setItem("seeded", "1");
    }
  });
  await page.goto("/templates");
  await expect(page.getByRole("button", { name: "Use Compact" })).toBeVisible();
  await page.getByRole("button", { name: "Preview color #15803d" }).click();
  await page.getByRole("button", { name: "Use Compact" }).click();
  await expect(page).toHaveURL(/\/resume-builder$/);
  await expect(label(page, "Name")).toHaveValue("Kept Name");
  await page.getByRole("navigation", { name: "Builder steps" }).getByRole("button", { name: /Design/ }).click();
  await expect(page.getByRole("button", { name: "Compact (fits more)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Resume color #15803d" })).toHaveAttribute("aria-pressed", "true");
});

test("cover letter: shares contact details, starts from an example, downloads with real text", async ({ page }, testInfo) => {
  await page.goto("/cover-letter");
  await label(page, "Name").fill("Jane Letter");
  await label(page, "Email").fill("jane@example.com");
  await label(page, "Job title").fill("Frontend Developer");
  await label(page, "Company").fill("Acme Corp");
  await page.getByRole("button", { name: "Start from an example" }).click();
  // A filled textarea's accessible name includes its text, so find it by field name
  await expect(page.locator('textarea[name="body"]')).toHaveValue(/Frontend Developer position at Acme Corp/);

  const text = await download(page, "Download Cover Letter", testInfo.outputPath("letter.pdf"));
  expectInOrder(text, ["Jane Letter", "jane@example.com", "Acme Corp", "Re: Frontend Developer", "Dear Hiring Manager,", "Frontend Developer position at Acme Corp", "Sincerely,"]);

  // Saved in the browser, and the name is shared with the resume
  await page.reload();
  await expect(label(page, "Job title")).toHaveValue("Frontend Developer");
  await page.goto("/resume-builder");
  await expect(label(page, "Name")).toHaveValue("Jane Letter");
});

test("template gallery keeps the resume's own color unless you pick one", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("open-resume-state", JSON.stringify({ settings: { themeColor: "#ef4444" } }));
      sessionStorage.setItem("seeded", "1");
    }
  });
  await page.goto("/templates");
  await page.getByRole("button", { name: "Use Banner" }).click();
  await expect(page).toHaveURL(/\/resume-builder$/);
  await page.getByRole("navigation", { name: "Builder steps" }).getByRole("button", { name: /Design/ }).click();
  await expect(page.getByRole("button", { name: "Banner (tinted header)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Resume color #ef4444" })).toHaveAttribute("aria-pressed", "true");
});

test("step view: moving a section keeps you on it", async ({ page }) => {
  await page.goto("/resume-builder");
  await page.getByRole("button", { name: "Next: Experience" }).click();
  await label(page, "Company").fill("Acme Corp");
  await page.getByRole("button", { name: "Move down" }).click();
  await expect(label(page, "Company")).toHaveValue("Acme Corp");
  await expect(
    page.getByRole("navigation", { name: "Builder steps" }).getByRole("button", { name: /Experience/ })
  ).toHaveAttribute("aria-current", "step");
});
