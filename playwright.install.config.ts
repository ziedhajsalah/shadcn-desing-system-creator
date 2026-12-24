import { defineConfig } from "@playwright/test"
import browserTests from "./playwright.config"

// Apart from the browser tests because it installs npm packages, which takes
// longer and needs the network.
export default defineConfig(browserTests, {
  testDir: "./install-test",
  timeout: 180_000,
})
