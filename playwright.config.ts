import { defineConfig, devices } from "@playwright/test";

// e2e runs against the static export in `out/` (run `npm run build` first).
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  use: { baseURL: "http://localhost:4173" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: "npx serve out -l 4173 --no-clipboard", port: 4173, reuseExistingServer: true },
});
