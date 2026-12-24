import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { Badge } from "@/catalog/components/badge"
import { Button } from "@/catalog/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/components/card"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { Checkbox } from "@/catalog/components/checkbox"
import { Input } from "@/catalog/components/input"
import { Select, SelectTrigger } from "@/catalog/components/select"
import { Tabs, TabsList, TabsTrigger } from "@/catalog/components/tabs"
import { iconSets } from "@/catalog/icons"
import type { RuleId, StateId } from "@/domain/catalog"
import { compileCss } from "@/preview/compiler/compile-css"
import { findPlace } from "@/preview/compiler/test-css"
import { splitClassList } from "./class-list"
import { parseClassName } from "./class-name"
import { height } from "./height"
import { PROPERTIES } from "./property-groups"
import { hasDarkValue, statesOf } from "./states"
import { TEST_RULES } from "./test-rules"

const { components, version } = currentCatalog

describe("statesOf", () => {
  it.each<[RuleId, Array<StateId>]>([
    ["cn-button", ["default", "hover", "focus", "disabled", "invalid", "open"]],
    [
      "cn-button-size-icon-xs",
      ["default", "hover", "focus", "disabled", "invalid", "open"],
    ],
    ["cn-card", ["default", "small"]],
    ["cn-card-header", ["default", "small"]],
    ["cn-dialog-content", ["default"]],
    ["cn-tabs", ["default"]],
    ["cn-tabs-list-variant-line", ["default"]],
    ["cn-tabs-trigger", ["default", "hover", "focus", "disabled", "selected"]],
    ["cn-select-item", ["default", "focus", "disabled", "selected"]],
  ])("offers for %s only the states it can be in", (ruleId, ids) => {
    expect(statesOf(ruleId).map(({ id }) => id)).toEqual(ids)
  })

  it("starts with the default state, and has each state once", () => {
    for (const { ruleId } of TEST_RULES) {
      const ids = statesOf(ruleId).map(({ id }) => id)

      expect(ids[0]).toBe("default")
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it.each(components.filter(({ id }) => id !== "dialog"))(
    "offers every state of $label for one of its parts",
    ({ parts, states }) => {
      const offered = parts.flatMap(({ ruleId }) =>
        statesOf(ruleId).map(({ id }) => id)
      )

      expect(new Set(offered)).toEqual(new Set(states))
    }
  )

  it("leaves out only modifiers that are about something else", () => {
    const others = TEST_RULES.flatMap(({ ruleId, classes }) => {
      const known = statesOf(ruleId).flatMap(({ modifiers }) => modifiers)
      return splitClassList(classes)
        .map((text) => parseClassName(text).modifiers)
        .map((modifiers) => modifiers.filter((name) => name !== "dark"))
        .filter(([first = "", ...more]) => {
          const isSimple = /^[a-z-]+$/.test(first) && more.length === 0
          return isSimple && !known.includes(first)
        })
        .map(([modifier]) => `${ruleId} ${modifier}:`)
    })

    expect([...new Set(others)].sort()).toEqual([
      // Does nothing: Base UI's checkbox is no form element.
      "cn-checkbox disabled:",
      // How it appears and goes away.
      "cn-dialog-content data-closed:",
      "cn-dialog-content data-open:",
      "cn-dialog-content sm:",
      "cn-dialog-overlay data-closed:",
      "cn-dialog-overlay data-open:",
      "cn-dialog-overlay supports-backdrop-filter:",
      // Something in it, or its usual look on larger screens.
      "cn-input file:",
      "cn-input md:",
      "cn-input placeholder:",
      "cn-select-content data-closed:",
      "cn-select-content data-open:",
      "cn-select-trigger data-placeholder:",
      "cn-tabs-trigger after:",
      // Does nothing: Base UI keeps a disabled tab focusable.
      "cn-tabs-trigger disabled:",
    ])
  })
})

describe("the modifier of a state", () => {
  it.each<[RuleId, StateId, ReactElement]>([
    ["cn-button", "disabled", <Button disabled />],
    ["cn-button", "invalid", <Button aria-invalid />],
    ["cn-button", "open", <Button aria-expanded />],
    ["cn-input", "disabled", <Input disabled />],
    ["cn-input", "invalid", <Input aria-invalid />],
    ["cn-badge", "invalid", <Badge aria-invalid />],
    ["cn-checkbox", "disabled", <Checkbox disabled />],
    ["cn-checkbox", "invalid", <Checkbox aria-invalid />],
    ["cn-checkbox", "selected", <Checkbox defaultChecked />],
    ["cn-checkbox-indicator", "disabled", <Checkbox defaultChecked disabled />],
    [
      "cn-select-trigger",
      "disabled",
      <Select disabled>
        <SelectTrigger />
      </Select>,
    ],
    [
      "cn-select-trigger",
      "invalid",
      <Select>
        <SelectTrigger aria-invalid />
      </Select>,
    ],
    [
      "cn-tabs-trigger",
      "disabled",
      <Tabs>
        <TabsList>
          <TabsTrigger value="a" disabled />
        </TabsList>
      </Tabs>,
    ],
    [
      "cn-tabs-trigger",
      "selected",
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a" />
        </TabsList>
      </Tabs>,
    ],
  ])("fits %s when it is %s", (ruleId, stateId, element) => {
    const tags = render(element).match(/<[^>]*>/g) ?? []
    const tag = tags.find((text) => text.includes(`${ruleId} `))
    const state = statesOf(ruleId).find(({ id }) => id === stateId)

    expect(tag).toMatch(new RegExp(` ${state?.modifiers[0]}(="(true)?")?[ >]`))
  })

  it.each(
    TEST_RULES.map(({ ruleId }) => ruleId).filter((id) => /^cn-card/.test(id))
  )("fits %s in a small card", (ruleId) => {
    const small = render(
      <Card size="sm">
        <CardHeader>
          <CardTitle />
          <CardDescription />
        </CardHeader>
        <CardContent />
        <CardFooter />
      </Card>
    )
    const tags = small.match(/<[^>]*>/g) ?? []
    const tag = tags.find((text) => new RegExp(`${ruleId}[ "]`).test(text))
    const isCard = tag?.includes("group/card") && tag.includes('size="sm"')
    const state = statesOf(ruleId).find(({ id }) => id === "small")

    expect(tag).toBeDefined()
    expect(state?.modifiers).toEqual([
      isCard ? "data-[size=sm]" : "group-data-[size=sm]/card",
    ])
  })

  it.each<[RuleId, number]>([
    ["cn-select-trigger", 8],
    ["cn-tabs-list", 8],
  ])("finds the usual height of %s, which has one too", (ruleId, amount) => {
    const { classes = "" } =
      TEST_RULES.find((rule) => rule.ruleId === ruleId) ?? {}
    const heights = statesOf(ruleId)
      .slice(0, 1)
      .map((state) => height.read(classes, state))

    expect(heights).toEqual([{ amount, unit: "spacing" }])
  })

  it("is optional only where the catalog has it", () => {
    const used = TEST_RULES.flatMap(({ ruleId, classes }) =>
      splitClassList(classes)
        .flatMap((text) => parseClassName(text).modifiers)
        .map((modifier) => `${elementOf(ruleId)} ${modifier}`)
    )
    const optional = TEST_RULES.flatMap(({ ruleId }) =>
      statesOf(ruleId)
        .flatMap((state) => state.optional)
        .map((modifier) => `${elementOf(ruleId)} ${modifier}`)
    )

    expect(used).toEqual(expect.arrayContaining(optional))
  })

  it("lets a new value win over the usual look", async () => {
    const pairs = TEST_RULES.flatMap(({ ruleId, classes }) => {
      const names = splitClassList(classes)
      const [usual, ...states] = statesOf(ruleId)

      return PROPERTIES.flatMap((property) => {
        const [place = -1] = property.findShown(classes, usual)
        const className = names[place]
        if (className === undefined) return []
        const custom = parseClassName(className).utility

        return states
          .filter((state) => property.read(classes, state) === null)
          .map((state) => {
            const written = property.write(classes, state, { custom })
            const added = splitClassList(written).slice(names.length)
            return { className, added }
          })
      })
    })
    expect(pairs.length).toBeGreaterThan(100)

    const everyClass = pairs.flatMap(({ className, added }) => [
      className,
      ...added,
    ])
    const result = await compileCss({
      tokens: {},
      rules: { "cn-button": everyClass.join(" ") },
    })
    const css = result.ok ? result.value.css : ""

    for (const { className, added } of pairs) {
      const usualPlace = findPlace(css, className)
      expect(usualPlace, className).toBeGreaterThan(-1)
      // Of two that apply, the one that is later in the CSS wins.
      for (const name of added) {
        expect(findPlace(css, name), name).toBeGreaterThan(usualPlace)
      }
    }
  })
})

describe("hasDarkValue", () => {
  const [usual, hover, focus] = statesOf("cn-button")

  it.each([
    ["h-8 hover:h-9", [false, false, false]],
    ["h-8 dark:hover:h-9", [false, true, false]],
    // This wins over a light `hover:h-9`, so that state needs one as well.
    ["h-8 dark:h-9", [true, true, true]],
  ])("tells for %j where dark mode is different", (classes, isDark) => {
    const states = [usual, hover, focus].filter((state) => state !== undefined)

    expect(states.map((state) => hasDarkValue(height, classes, state))).toEqual(
      isDark
    )
  })
})

function render(element: ReactElement): string {
  return renderToStaticMarkup(
    <CatalogComponents version={version} rules={{}} icons={iconSets.lucide}>
      {element}
    </CatalogComponents>
  )
}

/** The rule of the element that a variant or a size belongs to. */
function elementOf(ruleId: RuleId): string {
  return ruleId.replace(/-(variant|size)-.+$/, "")
}
