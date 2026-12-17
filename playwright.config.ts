import { defineConfig } from "@playwright/test";

// Dev mode by default. `npm run test:e2e:prod` checks the production build, and
// `npm run test:e2e:preview` the site as it is before launch.
const preview = process.env.E2E_MODE === "preview";
const production = preview || process.env.E2E_MODE === "production";
const port = production ? 3100 : Number(process.env.E2E_PORT ?? 3000);

export default defineConfig({
  testDir: "e2e",
  ...(preview
    ? { testMatch: "preview.spec.ts" }
    : { testIgnore: "preview.spec.ts" }),
  forbidOnly: Boolean(process.env.CI),
  // `next dev` builds each page on its first visit, so give it time.
  timeout: production ? 30_000 : 90_000,
  expect: { timeout: production ? 10_000 : 30_000 },
  workers: production ? 2 : 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 360, height: 780 } } },
  ],
  webServer: {
    command: production
      ? "npm run build && npm start"
      : `npm run dev:mock -- -p ${port}`,
    env: {
      NEXT_PUBLIC_API_MOCKING: "enabled",
      NEXT_PUBLIC_SITE_LIVE: String(!preview),
      PORT: String(port),
    },
    port,
    // Uses a `npm run dev:mock` that is already open.
    reuseExistingServer: !production,
    timeout: 180_000,
  },
});
