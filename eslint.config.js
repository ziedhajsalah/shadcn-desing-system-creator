//  @ts-check

import { fileURLToPath } from "node:url"
import { tanstackConfig } from "@tanstack/eslint-config"
import { defineConfig, includeIgnoreFile } from "eslint/config"
import { createNodeResolver } from "eslint-plugin-import-x"

export default defineConfig([
  includeIgnoreFile(fileURLToPath(new URL(".gitignore", import.meta.url))),
  { ignores: ["eslint.config.js", "src/routeTree.gen.ts"] },
  ...tanstackConfig,
  {
    rules: {
      "import/no-cycle": "off",
      "import/order": "off",
      "import/consistent-type-specifier-style": "off",
      "sort-imports": "off",
      "@typescript-eslint/array-type": "off",
      "@typescript-eslint/require-await": "off",
      "pnpm/json-enforce-catalog": "off",
    },
  },
  {
    // The domain is pure: no React, and nothing from the rest of the app.
    name: "app/domain-is-pure",
    files: ["src/domain/**/*.{ts,tsx}"],
    settings: {
      // Lets the path rule below follow "@/..." imports to real files.
      "import-x/resolver-next": [
        createNodeResolver({
          extensions: [".ts", ".tsx", ".js", ".json"],
          tsconfig: {
            configFile: fileURLToPath(
              new URL("tsconfig.json", import.meta.url)
            ),
          },
        }),
      ],
    },
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: "./src/domain",
              from: "./src",
              except: ["./domain"],
              message: "src/domain must not depend on other src folders.",
            },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // react, react-dom/client, @base-ui/react, lucide-react, ...
              regex: "(^|[/-])react([/-]|$)",
              message: "src/domain must not depend on React.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXElement, JSXFragment",
          message: "src/domain must not depend on React. JSX imports it.",
        },
      ],
    },
  },
])
