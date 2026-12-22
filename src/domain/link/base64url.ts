import { strFromU8, strToU8 } from "fflate"

// btoa and atob work on "binary strings", with one character per byte. The
// `true` makes fflate convert to and from those instead of UTF-8.

export function toBase64Url(bytes: Uint8Array): string {
  return btoa(strFromU8(bytes, true))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "")
}

/** Gives null for text that is not base64url. */
export function fromBase64Url(text: string): Uint8Array | null {
  // atob also accepts spaces and the other base64 alphabet.
  if (!/^[\w-]*$/.test(text)) return null
  try {
    return strToU8(atob(text.replaceAll("-", "+").replaceAll("_", "/")), true)
  } catch {
    return null
  }
}
