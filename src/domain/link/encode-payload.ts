import { deflateSync } from "fflate"
import { toBase64Url } from "@/domain/link/base64url"
import { addChecksum } from "@/domain/link/checksum"

/**
 * Turns the JSON of a design into text that is safe in any part of a URL. Equal
 * JSON gives equal text. `unpackDesign` reads it.
 */
export function encodePayload(json: Uint8Array): string {
  // Not the built-in CompressionStream: each browser may compress differently,
  // and then equal designs would give different links.
  return toBase64Url(addChecksum(deflateSync(json, { level: 9 })))
}
