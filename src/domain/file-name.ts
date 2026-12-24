const WITHOUT_A_NAME = "design-system"

/** Windows keeps these for devices, also with an ending such as ".zip". */
const RESERVED = /^(con|prn|aux|nul|(com|lpt)[1-9¹²³])$/

/**
 * A name for a file, from the name of its design: "acme-ui" for "Acme UI". The
 * ending comes after it.
 *
 * A design's name can come from a stranger's link. Only its letters and digits are
 * left here, in any language, with dashes between them. That works on Windows,
 * macOS and Linux, and needs no quotes in a command.
 */
export function toFileName(designName: string): string {
  const name = designName
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
  return name === "" || RESERVED.test(name) ? WITHOUT_A_NAME : name
}
