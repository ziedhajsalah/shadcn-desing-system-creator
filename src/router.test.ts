import { describe, expect, it } from "vitest"
import { getRouter } from "@/router"

describe("route rendering", () => {
  const { routesByPath } = getRouter()

  it.each(["/editor", "/preview"] as const)("%s is browser-only", (path) => {
    expect(routesByPath[path].options.ssr).toBe(false)
  })

  it("/ is rendered on the server", () => {
    expect(routesByPath["/"].options.ssr).not.toBe(false)
  })
})
