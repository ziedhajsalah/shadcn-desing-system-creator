import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

const MAX_LENGTH = 60

/**
 * Letters and digits of any language, and punctuation that is harmless in code.
 * A name ends up in the files that people install, so no quotes and no brackets
 * that mean something there.
 */
const NOT_PLAIN = /[^\p{L}\p{M}\p{N} \-_.,&+()]/u
// With spaces that keep the signs on one line.
const SIGNS = "- _ . , & + ( )".replaceAll(" ", "\u00a0")

/**
 * The name of a design as someone typed it, without extra spaces. Or, for
 * people, what is wrong with it.
 */
export function readDesignName(text: string): Result<string, string> {
  const name = text.normalize("NFC").trim().replace(/\s+/g, " ")
  if (name === "") return fail("Enter a name.")

  const { length } = [...name]
  if (length > MAX_LENGTH) {
    return fail(
      `A name can have ${MAX_LENGTH} characters. This one has ${length}.`
    )
  }

  const character = NOT_PLAIN.exec(name)?.[0]
  if (character !== undefined) {
    const isInvisible = /\p{C}/u.test(character)
    const found = isInvisible ? "an invisible character" : character
    return fail(
      `A name cannot have ${found} in it. Use letters, numbers, spaces and ${SIGNS}`
    )
  }
  return ok(name)
}

/** The wanted name, with a number after it if that name is taken. */
export function unusedName(
  wanted: string,
  taken: ReadonlyArray<string>
): string {
  const used = new Set(taken.map((name) => name.toLowerCase()))
  let name = shorten(wanted, "")
  for (let number = 2; used.has(name.toLowerCase()); number++) {
    name = shorten(wanted, ` ${number}`)
  }
  return name
}

function shorten(name: string, ending: string): string {
  const start = [...name].slice(0, MAX_LENGTH - ending.length).join("")
  return start.trimEnd() + ending
}
