import { describe, expect, it } from "vitest"
import type { Catalog, CatalogStyle } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import {
  rename,
  setColorToken,
  setRule,
  setSharedToken,
} from "@/domain/edit-design"
import type { DesignChange } from "@/domain/edit-design"
import { parseDesign } from "@/domain/parse-design"
import { testCatalog } from "@/domain/test-catalog"
import { hasChanges } from "./design-changes"
import { canUpgrade, upgradeDesign } from "./upgrade-design"
import type { Upgrade } from "./upgrade-design"

const start = createDesign(testCatalog, "nova", "Shop")

/** The next version, with these differences in its style Nova. */
function nextCatalog(
  change: (nova: CatalogStyle) => Partial<CatalogStyle> = () => ({}),
  rest: Partial<Catalog> = {}
): Catalog {
  const styles = testCatalog.styles.map((style) =>
    style.id === "nova" ? { ...style, ...change(style) } : style
  )
  return { ...testCatalog, version: "test-2", styles, ...rest }
}

function withRules(rules: CatalogStyle["rules"]): Catalog {
  return nextCatalog((nova) => ({ rules: { ...nova.rules, ...rules } }))
}

function withShared(shared: Partial<CatalogStyle["tokens"]["shared"]>) {
  return nextCatalog(({ tokens }) => ({
    tokens: { ...tokens, shared: { ...tokens.shared, ...shared } },
  }))
}

function upgrade(
  to: Catalog,
  ...changes: ReadonlyArray<DesignChange>
): Upgrade {
  const design = changes.reduce<DesignSystem>(
    (old, change) => change(old),
    start
  )
  const result = upgradeDesign(design, testCatalog, to)
  if (!result.ok) throw new Error(result.error.message)

  // What every upgrade has to be.
  expect(result.value.design.catalogVersion).toBe("test-2")
  expect(parseDesign(result.value.design, () => to)).toEqual({
    ok: true,
    value: result.value.design,
  })
  return result.value
}

describe("upgradeDesign", () => {
  it("only changes the version when both have the same", () => {
    const edits = [
      rename("Garden"),
      setSharedToken("radius", "1rem"),
      setColorToken("dark", "primary", "oklch(0.5 0.1 200)"),
      setRule("cn-card", "rounded-none py-4"),
    ]
    const { design, changes } = upgrade(nextCatalog(), ...edits)

    expect(design).toEqual({
      ...edits.reduce((old, change) => change(old), start),
      catalogVersion: "test-2",
    })
    expect(changes).toEqual({ theme: [], components: [], icons: null })
    expect(hasChanges(changes)).toBe(false)
  })

  it("fails when the new version does not have the style", () => {
    const to = nextCatalog(undefined, { styles: testCatalog.styles.slice(1) })

    expect(upgradeDesign(start, testCatalog, to)).toMatchObject({
      ok: false,
      error: { code: "unknown-style" },
    })
    expect(canUpgrade(start, to)).toBe(false)
  })
})

describe("canUpgrade", () => {
  it("is for a design of another version", () => {
    expect(canUpgrade(start, nextCatalog())).toBe(true)
    expect(canUpgrade(start, testCatalog)).toBe(false)
  })
})

describe("a theme variable", () => {
  const to = withShared({ radius: "0.5rem", spacing: "0.3rem" })

  it("gets the new value if the person did not change it", () => {
    const { design, changes } = upgrade(to)

    expect(design.tokens.shared).toEqual({})
    expect(changes.theme).toEqual([
      {
        ...{ group: "shared", id: "radius", isEditLost: false },
        ...{ from: "0.625rem", to: "0.5rem" },
      },
      {
        ...{ group: "shared", id: "spacing", isEditLost: false },
        ...{ from: "0.25rem", to: "0.3rem" },
      },
    ])
  })

  it("keeps the value of the person", () => {
    const { design, changes } = upgrade(to, setSharedToken("radius", "1rem"))

    expect(design.tokens.shared).toEqual({ radius: "1rem" })
    expect(changes.theme.map(({ id }) => id)).toEqual(["spacing"])
  })

  it("is no change of the person any more if shadcn now has the same", () => {
    const { design, changes } = upgrade(to, setSharedToken("radius", "0.5rem"))

    expect(design.tokens.shared).toEqual({})
    expect(changes.theme.map(({ id }) => id)).toEqual(["spacing"])
  })

  it("has a value for light and one for dark if it is a colour", () => {
    const other = nextCatalog(({ tokens }) => ({
      tokens: {
        ...tokens,
        light: { ...tokens.light, primary: "oklch(0.3 0 0)" },
        dark: { ...tokens.dark, border: "oklch(0.4 0 0)" },
      },
    }))
    const { design, changes } = upgrade(
      other,
      setColorToken("dark", "border", "oklch(0.6 0 0)")
    )

    expect(design.tokens.dark).toEqual({ border: "oklch(0.6 0 0)" })
    expect(changes.theme).toEqual([
      {
        ...{ group: "light", id: "primary", isEditLost: false },
        ...{ from: "oklch(0.205 0 0)", to: "oklch(0.3 0 0)" },
      },
    ])
  })

  it("is not in the list if only its text is another one", () => {
    const { changes } = upgrade(
      nextCatalog(({ tokens }) => ({
        tokens: {
          ...tokens,
          shared: { ...tokens.shared, radius: "10px" },
          light: { ...tokens.light, primary: "oklch(20.5% 0 0)" },
        },
      }))
    )

    expect(changes.theme).toEqual([])
  })
})

describe("a font", () => {
  const chosen = setSharedToken("font-sans", "Lora, serif")

  it("of the person goes when the new version does not have it", () => {
    const to = nextCatalog(undefined, {
      fonts: testCatalog.fonts.filter(({ id }) => id !== "lora"),
    })
    const { design, changes } = upgrade(
      to,
      chosen,
      setSharedToken("font-heading", "Lora, serif")
    )

    expect(design.tokens.shared).toEqual({})
    expect(changes.theme).toEqual([
      {
        ...{ group: "shared", id: "font-heading", isEditLost: true },
        ...{ from: "Lora, serif", to: "var(--font-sans)" },
      },
      {
        ...{ group: "shared", id: "font-sans", isEditLost: true },
        ...{ from: "Lora, serif", to: "Geist" },
      },
    ])
  })

  it("stays the same font when the new version writes it in another way", () => {
    const to = nextCatalog(undefined, {
      fonts: testCatalog.fonts.map((font) =>
        font.id === "lora" ? { ...font, value: "Lora Variable, serif" } : font
      ),
    })
    const { design, changes } = upgrade(to, chosen)

    expect(design.tokens.shared).toEqual({
      "font-sans": "Lora Variable, serif",
    })
    expect(changes.theme).toEqual([])
  })
})

describe("a rule", () => {
  const to = withRules({ "cn-button-size-default": "h-9 gap-1.5 px-3" })
  const size = {
    kind: "changed",
    ruleId: "cn-button-size-default",
    label: "Size default",
  }

  it("gets the new classes if the person did not change it", () => {
    const { design, changes } = upgrade(to)

    expect(design.rules).toEqual({})
    expect(changes.components).toEqual([
      {
        ...{ kind: "changed", id: "button", label: "Button" },
        hasNewCode: false,
        parts: [
          {
            ...size,
            removed: ["h-8", "px-2.5"],
            added: ["h-9", "px-3"],
            isEdited: false,
          },
        ],
      },
    ])
  })

  it("has what both changed", () => {
    const { design, changes } = upgrade(
      to,
      setRule("cn-button-size-default", "h-12 px-2.5 shadow-md")
    )

    expect(design.rules).toEqual({
      "cn-button-size-default": "h-12 shadow-md px-3",
    })
    expect(changes.components[0]?.parts).toEqual([
      { ...size, removed: ["px-2.5"], added: ["px-3"], isEdited: true },
    ])
  })

  it("is not in the list if the person's classes win over all new ones", () => {
    const { design, changes } = upgrade(
      to,
      setRule("cn-button-size-default", "h-12 gap-1.5 px-6")
    )

    expect(design.rules).toEqual({
      "cn-button-size-default": "h-12 gap-1.5 px-6",
    })
    expect(changes.components).toEqual([])
  })

  it("keeps the person's text letter by letter if shadcn did not change it", () => {
    const own = "py-4 rounded-none p-4 rounded-none"

    expect(upgrade(to, setRule("cn-card", own)).design.rules).toEqual({
      "cn-card": own,
    })
  })

  it("is not in the list if only the order of its classes is another one", () => {
    const { changes } = upgrade(withRules({ "cn-card": "py-4 rounded-xl" }))

    expect(changes.components).toEqual([])
  })
})

describe("a part", () => {
  const [button, card] = testCatalog.components
  const withoutSize = nextCatalog(
    ({ rules: { "cn-button-size-default": _, ...rules } }) => ({
      rules: { ...rules, "cn-button-size-huge": "h-20" },
    }),
    {
      components: [
        {
          ...button!,
          parts: [
            ...button!.parts.slice(0, 1),
            { ruleId: "cn-button-size-huge", label: "Size huge", kind: "size" },
          ],
        },
        card!,
      ],
    }
  )

  it("goes with the person's change if the new version lacks it", () => {
    const { design, changes } = upgrade(
      withoutSize,
      setRule("cn-button-size-default", "h-12"),
      setRule("cn-card", "p-4")
    )

    expect(design.rules).toEqual({ "cn-card": "p-4" })
    expect(changes.components.flatMap(({ parts }) => parts)).toEqual([
      {
        ...{ kind: "new", ruleId: "cn-button-size-huge", label: "Size huge" },
        ...{ removed: [], added: ["h-20"], isEdited: false },
      },
      {
        ...{ kind: "gone", ruleId: "cn-button-size-default" },
        label: "Size default",
        ...{ removed: ["h-12"], added: [], isEdited: true },
      },
    ])
  })

  it("comes and goes with its component", () => {
    const dialog = { ...card!, id: "dialog", label: "Dialog", parts: [] }
    const to = nextCatalog(
      ({ rules: { "cn-card": _, ...rules } }) => ({ rules }),
      { components: [button!, dialog] }
    )

    expect(
      upgrade(to).changes.components.map(({ kind, label }) => [kind, label])
    ).toEqual([
      ["new", "Dialog"],
      ["gone", "Card"],
    ])
  })
})

it("tells when the style has the icons of another library", () => {
  const { changes } = upgrade(nextCatalog(() => ({ iconLibrary: "phosphor" })))

  expect(changes.icons).toEqual({ from: "lucide", to: "phosphor" })
  expect(hasChanges(changes)).toBe(true)
})

it("tells when shadcn changed the code of a component", () => {
  const to = nextCatalog(undefined, {
    components: testCatalog.components.map((component) =>
      component.id === "card"
        ? { ...component, fingerprint: "card-2" }
        : component
    ),
  })

  expect(upgrade(to).changes.components).toEqual([
    {
      ...{ kind: "changed", id: "card", label: "Card" },
      ...{ hasNewCode: true, parts: [] },
    },
  ])
})
