import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

/**
 * The command that installs a design into a project, or why there is none.
 * `origin` is this app's address, such as "https://example.com".
 */
export function installCommand(
  origin: string,
  design: DesignSystem
): Result<string, string> {
  const packed = packDesign(design)
  if (!packed.ok) return fail(packed.error.message)
  if (!packed.value.fitsInstallCommand) {
    return fail("This design has too many changes for an install command.")
  }
  return ok(`npx shadcn@latest add "${origin}/r/${packed.value.payload}"`)
}
