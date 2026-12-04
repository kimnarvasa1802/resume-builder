import { EXAMPLE_BULLETS, guessRole, PLACEHOLDER } from "lib/example-bullets";
import { checkResume } from "lib/resume-check";

test("guessRole picks a role from common job titles", () => {
  expect(guessRole("Shopify Developer")).toBe("Web developer (Shopify, WordPress)");
  expect(guessRole("Senior Software Engineer")).toBe("Software engineer");
  expect(guessRole("Registered Nurse")).toBe("Nurse, healthcare");
  expect(guessRole("Barista")).toBe("Retail, hospitality");
  expect(guessRole("Marketing Intern")).toBe("Marketing");
  expect(guessRole("")).toBe("Software engineer");
});

test("every example bullet has a placeholder and starts with a strong verb", () => {
  for (const [role, bullets] of Object.entries(EXAMPLE_BULLETS)) {
    expect(bullets.length).toBeGreaterThanOrEqual(5);
    for (const b of bullets) {
      expect(PLACEHOLDER.test(b)).toBe(true);
      expect(b.length).toBeLessThanOrEqual(220);
      // An example must not itself fail the "strong verbs" or "pronoun" checks
      const fails = checkResume({
        profile: { name: "", email: "", phone: "", url: "", summary: "", location: "" },
        workExperiences: [{ company: role, location: "", jobTitle: "", date: "", descriptions: [b] }],
        educations: [], projects: [], skills: { featuredSkills: [], descriptions: [] }, custom: { descriptions: [] },
      }).checks.filter((c) => !c.passed).map((c) => c.id);
      expect(fails).not.toContain("strong-verbs");
      expect(fails).not.toContain("no-pronouns");
    }
  }
});
