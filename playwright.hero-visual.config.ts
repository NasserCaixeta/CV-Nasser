import { defineConfig, devices } from "@playwright/test";

const externalUrl = process.env.HERO_VISUAL_BASE_URL;
const visualAuditUrl = externalUrl ?? "http://127.0.0.1:3010";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "hero-visual-audit.spec.ts",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: visualAuditUrl,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "Chromium DPR 1",
      use: {
        ...devices["Desktop Chrome"],
        deviceScaleFactor: 1,
      },
    },
  ],
  webServer: externalUrl
    ? undefined
    : {
        command: "npm run dev -- --hostname 127.0.0.1 --port 3010",
        url: `${visualAuditUrl}/pt`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
