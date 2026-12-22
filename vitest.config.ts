import { defineConfig } from "vitest/config"

// Separate from vite.config.ts so unit tests run without the app's plugins.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
  },
})
