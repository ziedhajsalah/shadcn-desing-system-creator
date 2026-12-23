import type { DesignSystem } from "@/domain/design-schema"
import { MAX_INSTALL_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { toFontsQuery } from "@/domain/theme-fonts"
import type { FontSelection } from "@/domain/theme-fonts"

/**
 * The command that installs a design into a project, or how much too large the
 * design is for one. `origin` is this app's address, such as
 * "https://example.com".
 *
 * The quotes are for zsh, which gives a "?" a meaning of its own. Inside them, no
 * character of the address means anything to bash, zsh, PowerShell or Windows'
 * command prompt.
 */
export function installCommand(
  origin: string,
  design: DesignSystem,
  fonts: FontSelection
): Result<string, string> {
  const packed = packDesign(design)
  if (!packed.ok) return fail("It needs far more room than a command has.")

  const { payload, fitsInstallCommand } = packed.value
  if (!fitsInstallCommand) return fail(describeSize(payload.length))
  const address = `${origin}/r/${payload}${toFontsQuery(fonts)}`
  return ok(`npx shadcn@latest add "${address}"`)
}

function describeSize(length: number): string {
  const tooMuch =
    (length - MAX_INSTALL_PAYLOAD_LENGTH) / MAX_INSTALL_PAYLOAD_LENGTH
  return tooMuch < 1
    ? `It needs ${Math.ceil(tooMuch * 100)}% more room than a command has.`
    : `It needs about ${Math.round(tooMuch + 1)} times the room that a command has.`
}
