import { defineConfig, devices } from "@playwright/test";

// Runs in CI only (see .github/workflows/ci.yml). Never run locally.
// CI builds the site first, then this config starts it with npm run start.
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    timeout: 60_000,
  },
});
