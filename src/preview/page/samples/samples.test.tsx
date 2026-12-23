import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { samples } from "."

describe.each(samples)(
  "the sample of $componentId",
  ({ componentId, Sample }) => {
    const component = currentCatalog.components.find(
      ({ id }) => id === componentId
    )
    const html = renderToStaticMarkup(<Sample />)

    it("shows every part in the catalog", () => {
      const classes = valuesOf("class").flatMap((value) => value.split(" "))

      expect(component?.parts.length).toBeGreaterThan(0)
      for (const { ruleId } of component?.parts ?? []) {
        expect(classes).toContain(ruleId)
      }
    })

    it("shows every state in the catalog", () => {
      // A component without states is only shown as it is.
      const shown = new Set(["default", ...valuesOf("data-shown-state")])

      expect([...shown].sort()).toEqual([...(component?.states ?? [])].sort())
    })

    it("has a name of its own for each example", () => {
      const names = valuesOf("data-sample")

      expect(names.length).toBeGreaterThan(0)
      expect(new Set(names).size).toBe(names.length)
      for (const name of names) {
        expect(name.startsWith(`${componentId}/`)).toBe(true)
      }
    })

    function valuesOf(attribute: string): Array<string> {
      return [...html.matchAll(new RegExp(` ${attribute}="([^"]*)"`, "g"))].map(
        ([, value = ""]) => value
      )
    }
  }
)
