import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { toFontsQuery } from "@/domain/theme-fonts"
import type { FontSelection } from "@/domain/theme-fonts"

/** The server needs less than a second, or a few when it has just started. */
const PATIENCE = 30_000

/** Asks the server for the zip of a design, or says why there is none. */
export async function requestZip(
  design: DesignSystem,
  fonts: FontSelection
): Promise<Result<Blob, string>> {
  const packed = packDesign(design)
  if (!packed.ok) {
    return fail("This design is too large. Shorten its longest class lists.")
  }

  try {
    const response = await fetch(`/download${toFontsQuery(fonts)}`, {
      method: "POST",
      body: packed.value.payload,
      signal: AbortSignal.timeout(PATIENCE),
    })
    if (response.ok) return ok(await response.blob())
    // Only this status comes with a message for people.
    if (response.status === 400) return fail((await response.json()).message)
    return fail("Something went wrong on the server. Try again.")
  } catch {
    return fail(
      "The server did not answer. Check your connection and try again."
    )
  }
}
