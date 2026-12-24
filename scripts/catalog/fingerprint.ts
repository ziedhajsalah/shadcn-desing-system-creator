import { createHash } from "node:crypto"
import { removeImports } from "./typescript-source.ts"

/**
 * Tells whether a component's own code is the same in two versions. The imports do
 * not count: shadcn moves its files, and the component stays the same.
 */
export function fingerprint(fileName: string, source: string): string {
  // The empty lines between the imports are still there.
  const code = removeImports(fileName, source).replace(/\s+/g, " ").trim()
  return createHash("sha256").update(code).digest("hex").slice(0, 8)
}
