import type { DesignError } from "@/domain/design-error"
import type { DesignSystem } from "@/domain/design-schema"
import { fromBase64Url } from "@/domain/link/base64url"
import { removeChecksum } from "@/domain/link/checksum"
import { inflateUpTo } from "@/domain/link/inflate-up-to"
import { MAX_DESIGN_BYTES, MAX_PAYLOAD_LENGTH } from "@/domain/link/limits"
import { parseDesign } from "@/domain/parse-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

const DAMAGED: DesignError = {
  code: "damaged-link",
  message: "This link is incomplete or damaged.",
}

const TOO_LARGE: DesignError = {
  code: "too-large",
  message: "This link holds more data than a design can have.",
}

/**
 * Reads a design from the payload of a link. Never throws. `parseDesign` says
 * what the result can contain.
 */
export function unpackDesign(
  payload: string,
  findCatalog: FindCatalog
): Result<DesignSystem, DesignError> {
  if (payload.length > MAX_PAYLOAD_LENGTH) return fail(TOO_LARGE)

  const bytes = fromBase64Url(payload)
  const packed = bytes && removeChecksum(bytes)
  if (!packed) return fail(DAMAGED)

  const json = inflateUpTo(MAX_DESIGN_BYTES, packed)
  if (!json.ok) return fail(json.error === "too-large" ? TOO_LARGE : DAMAGED)

  const input = readJson(json.value)
  return input.ok ? parseDesign(input.value, findCatalog) : input
}

function readJson(bytes: Uint8Array): Result<unknown, DesignError> {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    return ok(JSON.parse(text))
  } catch {
    return fail(DAMAGED)
  }
}
