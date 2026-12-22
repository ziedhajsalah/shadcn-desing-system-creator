import { deflateSync } from "fflate"
import type { DesignError } from "@/domain/design-error"
import type { DesignSystem } from "@/domain/design-schema"
import { toBase64Url } from "@/domain/link/base64url"
import { canonicalJson } from "@/domain/link/canonical-json"
import {
  MAX_DESIGN_BYTES,
  MAX_INSTALL_PAYLOAD_LENGTH,
} from "@/domain/link/limits"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

export interface PackedDesign {
  /** The design as text that is safe in any part of a URL. */
  readonly payload: string
  /**
   * False when the payload is too long for an install command. It still works
   * in a share link.
   */
  readonly fitsInstallCommand: boolean
}

/**
 * Packs a design into a link. Equal designs give equal links.
 *
 * Fails only for a design that `unpackDesign` would refuse for its size, which
 * takes hundreds of kilobytes of edits. Better no link than one that never
 * opens.
 */
export function packDesign(
  design: DesignSystem
): Result<PackedDesign, DesignError> {
  const json = new TextEncoder().encode(canonicalJson(design))
  if (json.length > MAX_DESIGN_BYTES) {
    return fail({
      code: "too-large",
      message: "This design is too large to fit in a link.",
    })
  }

  // Not the built-in CompressionStream: each browser may compress differently,
  // and then equal designs would give different links.
  const payload = toBase64Url(deflateSync(json, { level: 9 }))
  return ok({
    payload,
    fitsInstallCommand: payload.length <= MAX_INSTALL_PAYLOAD_LENGTH,
  })
}
