import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { ButtonSample } from "./button"

it("shows every part of Button in the catalog", () => {
  const button = currentCatalog.components.find(({ id }) => id === "button")
  const html = renderToStaticMarkup(<ButtonSample />)
  const classes = [...html.matchAll(/class="([^"]*)"/g)].flatMap(
    ([, value]) => value?.split(" ") ?? []
  )

  expect(button?.parts.length).toBeGreaterThan(0)
  for (const { ruleId } of button?.parts ?? []) {
    expect(classes).toContain(ruleId)
  }
})
