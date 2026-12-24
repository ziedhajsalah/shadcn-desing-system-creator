import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL, trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // The dev server, because React only describes hydration mismatches there.
  // Never reuse a running server: it could belong to another checkout.
  webServer: {
    command: `npx vite dev --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
})
