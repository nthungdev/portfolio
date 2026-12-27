import { defineConfig, devices } from "@playwright/test";

const E2E_PORT = Number(process.env.E2E_PORT ?? 3109);
const BASE_URL = `http://127.0.0.1:${E2E_PORT}`;

export default defineConfig({
  // Covers the smoke test in e2e/ and the site suite in tests/e2e/.
  testDir: ".",
  testMatch: "**/e2e/**/*.spec.ts",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  webServer: {
    command: `pnpm build && pnpm start -p ${E2E_PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 300_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
