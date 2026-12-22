import { defineConfig } from "vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  // shadcn's compiler is Node-only. If Vite pre-bundles it for the browser,
  // the dev server crashes.
  optimizeDeps: { exclude: ["shadcn", "shadcn/utils"] },
  plugins: [
    tailwindcss(),
    tanstackStart({
      // The build already fails when browser code imports a *.server.ts file.
      // This does the same for the compiler itself.
      importProtection: { client: { specifiers: [/^@?shadcn(\/|$)/] } },
    }),
    viteReact(),
  ],
})
