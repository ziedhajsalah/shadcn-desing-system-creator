import type { DesignError } from "@/domain/design-error"
import type { DesignSystem } from "@/domain/design-schema"
import { MAX_DESIGN_BYTES } from "@/domain/link/limits"
import { parseDesign } from "@/domain/parse-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail } from "@/domain/result"
import type { Result } from "@/domain/result"

/** The file in the zip that this app can open again. */
export const DESIGN_FILE_NAME = "design-system.json"

/**
 * The largest file to read. Line breaks and indentation come on top of the design,
 * also those of another editor, and twice as much is more than they ever need.
 */
export const MAX_DESIGN_FILE_BYTES = 2 * MAX_DESIGN_BYTES

/** The text of the file for a design. `readDesignFile` reads it. */
export function writeDesignFile(design: DesignSystem): string {
  return `${JSON.stringify(design, null, 2)}\n`
}

/**
 * Reads a design from the content of a file. Never throws. `parseDesign` says what
 * the result can contain. The file's name and type say nothing about its content,
 * so there is no place for them here.
 *
 * Of a file that is larger than `MAX_DESIGN_FILE_BYTES`, one byte more than that is
 * enough.
 */
export function readDesignFile(
  bytes: Uint8Array,
  findCatalog: FindCatalog
): Result<DesignSystem, DesignError> {
  // Before the size, because a zip can be larger than a design.
  if (isZip(bytes)) return fail(ZIP)
  if (bytes.length > MAX_DESIGN_FILE_BYTES) return fail(TOO_LARGE)

  const json = readJson(bytes)
  if (!json) return fail(NOT_A_DESIGN)
  if (json.size > MAX_DESIGN_BYTES) return fail(TOO_LARGE)
  if (!hasKey(json.value, "schemaVersion")) {
    // The files from `figmaTokens` have the colours in this group.
    return fail(hasKey(json.value, "color") ? TOKENS : NOT_A_DESIGN)
  }
  return parseDesign(json.value, findCatalog)
}

const ZIP: DesignError = {
  code: "wrong-file",
  message: `This is a zip. Unpack it, and open the file ${DESIGN_FILE_NAME} from it.`,
}

const TOKENS: DesignError = {
  code: "wrong-file",
  message: `This file has the theme for Figma. Open the file ${DESIGN_FILE_NAME} from the same zip.`,
}

const NOT_A_DESIGN: DesignError = {
  code: "wrong-file",
  message: `This is not a design from this app, or the file is damaged. Open the file ${DESIGN_FILE_NAME} from a zip that you downloaded here.`,
}

const TOO_LARGE: DesignError = {
  code: "too-large",
  message: "This file is larger than a design can be.",
}

/** Every zip starts with these: "PK", and then the kind of its first part. */
function isZip([first, second, third, fourth]: Uint8Array): boolean {
  return first === 0x50 && second === 0x4b && third === 3 && fourth === 4
}

interface Json {
  readonly value: unknown
  /** In bytes, without the spaces and line breaks between the values. */
  readonly size: number
}

/** Gives null for a text that is not JSON. */
function readJson(bytes: Uint8Array): Json | null {
  try {
    // This leaves out the byte order mark that some editors on Windows write.
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    const value: unknown = JSON.parse(text)
    // Throws for a value that is thousands of levels deep.
    const compact = JSON.stringify(value)
    return { value, size: new TextEncoder().encode(compact).length }
  } catch {
    return null
  }
}

function hasKey(value: unknown, key: string): boolean {
  return (
    typeof value === "object" && value !== null && Object.hasOwn(value, key)
  )
}
