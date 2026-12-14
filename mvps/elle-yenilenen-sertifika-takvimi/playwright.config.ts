import { defineConfig } from "@playwright/test";

// e2e runs against its own SQLite file (prisma/e2e.db), recreated on every run.
const env = { DATABASE_URL: "file:./e2e.db", APP_TODAY: "2026-12-14" };

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  workers: 1,
  use: {
    baseURL: "http://localhost:3123",
    launchOptions: { executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" },
  },
  webServer: {
    command: "rm -f prisma/e2e.db prisma/e2e.db-journal && npx prisma migrate deploy && npm run build && npx next start -p 3123",
    url: "http://localhost:3123",
    env,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
