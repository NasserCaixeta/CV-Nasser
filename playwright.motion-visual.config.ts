import { defineConfig, devices } from "@playwright/test";

const externalUrl = process.env.MOTION_AUDIT_BASE_URL;
const motionAuditUrl = externalUrl ?? "http://127.0.0.1:3020";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "motion-visual-audit.spec.ts",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: motionAuditUrl,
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
        command: "npm run dev -- --hostname 127.0.0.1 --port 3020",
        url: `${motionAuditUrl}/pt`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
