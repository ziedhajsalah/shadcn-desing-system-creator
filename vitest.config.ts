import { defineConfig } from "vitest/config"

// Separate from vite.config.ts so unit tests run without the app's plugins.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    // Vitest empties every CSS file by default, even one imported as text.
    css: { include: /\?raw$/ },
    // The slowest tests take about a second. While the browser tests run too, that
    // can become more than the usual 5 seconds.
    testTimeout: 20_000,
  },
})
