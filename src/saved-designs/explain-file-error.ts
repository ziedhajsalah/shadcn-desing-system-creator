import type { DesignError, DesignErrorCode } from "@/domain/design-error"
import { DESIGN_FILE_NAME } from "@/domain/design-file"

/** Why a file cannot be opened. */
export interface FileProblem {
  /** For people: what is wrong, and what they can do. */
  readonly message: string
  /** What the app does not know or allow, if it is a detail. */
  readonly detail: string | null
}

export const UNREADABLE: FileProblem = {
  message:
    "The browser cannot read this file. It may have been moved or deleted since you chose it. Try again.",
  detail: null,
}

const NEWER_APP =
  "A newer version of this app probably made this file. Reload the page to get that version, or try again later."

const EXPLANATIONS: Partial<Record<DesignErrorCode, string>> = {
  "too-large": `This file is larger than a design can be. Open the file ${DESIGN_FILE_NAME} from a zip that you downloaded here.`,
  "unsupported-schema-version": NEWER_APP,
  "unknown-catalog-version": NEWER_APP,
}

/** For anything else: a newer version of the app can have more styles and fonts. */
const NOT_ALLOWED =
  "This file has something in it that this app does not know or allow. A newer version of the app made it, or someone changed it by hand. Undo that change, or reload the page to get the newest version."

/** `openLink` in `editor/sharing/` does the same for links. */
export function explainFileError({ code, message }: DesignError): FileProblem {
  // This message already says which file is the right one.
  if (code === "wrong-file") return { message, detail: null }

  const explanation = EXPLANATIONS[code]
  return {
    message: explanation ?? NOT_ALLOWED,
    detail: explanation === undefined ? message : null,
  }
}
