import { afterEach, expect, it, vi } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { MAX_DESIGN_BYTES } from "@/domain/link/limits"
import { noise } from "@/domain/link/test-noise"
import { requestZip } from "./request-zip"

afterEach(() => vi.unstubAllGlobals())

// e2e/export.spec.ts has the other errors. Such a design is too slow to edit there.
it("says that a design is too large for a zip, without asking the server", async () => {
  const fetch = vi.fn()
  vi.stubGlobal("fetch", fetch)
  const design = {
    ...createDesign(currentCatalog, "nova", "Test"),
    rules: { "cn-card": noise(MAX_DESIGN_BYTES) },
  }

  expect(await requestZip(design, "changed")).toEqual({
    ok: false,
    error: "This design is too large. Shorten its longest class lists.",
  })
  expect(fetch).not.toHaveBeenCalled()
})
