import { strToU8 } from "fflate"
import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { readDesignFile, writeDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import {
  conflicting,
  edited,
  overlapping,
  themed,
} from "../../install-test/designs"
import { madeWithControls } from "../../install-test/made-with-controls"

const WAYS = {
  link: (design: DesignSystem) => {
    const packed = packDesign(design)
    if (!packed.ok) throw new Error(packed.error.message)
    return unpackDesign(packed.value.payload, getCatalog)
  },
  file: (design: DesignSystem) =>
    readDesignFile(strToU8(writeDesignFile(design)), getCatalog),
}

describe.each(Object.entries(WAYS))(
  "a %s keeps every letter of",
  (_way, reopen) => {
    it.each([
      edited,
      overlapping,
      conflicting,
      themed,
      ...currentCatalog.styles.map(({ id }) => madeWithControls(id)),
    ])("a design that we install: $name, from $style", (design) => {
      expect(reopen(design)).toEqual({ ok: true, value: design })
    })

    it.each(currentCatalog.styles)(
      "the class lists of $label, with one more class",
      ({ id, rules }) => {
        const changed = Object.entries(rules).map(([ruleId, classes]) => [
          ruleId,
          `${classes} h-11`.trim(),
        ])
        const design: DesignSystem = {
          ...createDesign(currentCatalog, id, "Acme"),
          rules: Object.fromEntries(changed),
        }

        expect(changed).toHaveLength(57)
        expect(reopen(design)).toEqual({ ok: true, value: design })
      }
    )

    it.each(currentCatalog.fonts)("a design with $label", ({ value }) => {
      const unedited = createDesign(currentCatalog, "nova", "Acme")
      const isStart = Object.values(
        currentCatalog.styles.find(({ id }) => id === "nova")?.tokens.shared ??
          {}
      ).includes(value)
      const shared = isStart
        ? { "font-heading": value, "font-mono": value }
        : { "font-heading": value, "font-sans": value, "font-mono": value }
      const design = { ...unedited, tokens: { ...unedited.tokens, shared } }

      expect(reopen(design)).toEqual({ ok: true, value: design })
    })
  }
)
