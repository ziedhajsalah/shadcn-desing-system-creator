import type { DesignError, DesignErrorCode } from "@/domain/design-error"
import { unusedName } from "@/domain/design-name"
import type { DesignSystem } from "@/domain/design-schema"
import { unpackDesign } from "@/domain/link/unpack-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

/** The design in a link, as this browser shows it. */
export interface LinkedDesign {
  readonly design: DesignSystem
  /** What the link calls it. Here it has another name if that one is taken. */
  readonly nameInLink: string
}

/** Why a link cannot be opened. */
export interface LinkError {
  readonly code: "broken-link"
  /** For people: what probably happened, and what they can do. */
  readonly message: string
  /** What the app does not know or allow, if it is a detail. */
  readonly detail: string | null
}

/**
 * Opens the design in a link. If its name is taken it gets another one at once,
 * and not when the first edit saves it. The name would change under someone's
 * hands then.
 */
export function openLink(
  payload: string,
  taken: ReadonlyArray<string>,
  findCatalog: FindCatalog
): Result<LinkedDesign, LinkError> {
  const unpacked = unpackDesign(payload, findCatalog)
  if (!unpacked.ok) return fail(explain(unpacked.error))

  const { name } = unpacked.value
  return ok({
    design: { ...unpacked.value, name: unusedName(name, taken) },
    nameInLink: name,
  })
}

const NEWER_APP =
  "A newer version of this app probably made this link. Reload the page to get that version, or try again later."

const EXPLANATIONS: Partial<Record<DesignErrorCode, string>> = {
  "damaged-link":
    "A part of this link is missing or changed. That can happen when it is copied or sent. Ask for the link again, and copy all of it.",
  "too-large":
    "This link holds more than a design can have, so this app did not make it. Ask for a new link.",
  "unsupported-schema-version": NEWER_APP,
  "unknown-catalog-version": NEWER_APP,
}

/**
 * For anything else. It is no accident, because the checksum of the link is right.
 * A newer version of the app can have more styles, fonts and rules, and anyone can
 * make a link by hand.
 */
const NOT_ALLOWED =
  "This link has something in it that this app does not know or allow. A newer version of the app made it, or someone changed it by hand. Reload the page to get the newest version. If that does not help, do not use this link."

function explain({ code, message }: DesignError): LinkError {
  const explanation = EXPLANATIONS[code]
  return {
    code: "broken-link",
    message: explanation ?? NOT_ALLOWED,
    detail: explanation === undefined ? message : null,
  }
}
