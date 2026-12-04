import { defineConfig } from "@playwright/test";

// Tests the static export in out/ (run `npm run build` first).
export default defineConfig({
  testDir: "e2e",
  // Installed Google Chrome (also on GitHub's Ubuntu runners), so no browser download is needed
  use: { baseURL: "http://localhost:4173", channel: "chrome" },
  webServer: {
    command: "node e2e/serve.mjs",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
});
