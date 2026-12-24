import { expect, it } from "vitest"
import { KEY_START as DESIGN_KEY_START } from "./browser-design-repository"
import {
  KEY_START,
  createBrowserDeclinedUpgrades,
} from "./browser-declined-upgrades"

it("remembers the version that was offered for a design", () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
  createBrowserDeclinedUpgrades(() => storage).add("a", "2")

  const declined = createBrowserDeclinedUpgrades(() => storage)
  expect(declined.has("a", "2")).toBe(true)
  expect(declined.has("a", "3")).toBe(false)
  expect(declined.has("b", "2")).toBe(false)
})

it("does without a storage", () => {
  const declined = createBrowserDeclinedUpgrades(() => {
    throw new Error("blocked")
  })

  expect(() => declined.add("a", "2")).not.toThrow()
  expect(declined.has("a", "2")).toBe(false)
})

it("does not look like a saved design", () => {
  expect(KEY_START.startsWith(DESIGN_KEY_START)).toBe(false)
})
