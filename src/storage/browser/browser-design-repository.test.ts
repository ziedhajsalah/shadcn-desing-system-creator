import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"
import { describeDesignRepository } from "@/storage/design-repository-suite"
import { createBrowserDesignRepository } from "./browser-design-repository"
import type { TextStorage } from "./browser-design-repository"

const design = createDesign(testCatalog, "nova", "Acme")
const KEY = "shadcn-design-system-creator/design/a"

describeDesignRepository("The repository in the browser", design, () => {
  const storage = createTextStorage()
  return () => createBrowserDesignRepository(() => storage, findTestCatalog)
})

/** With the design in it as "a", stored in the way that a test asks for. */
function openWith(text: string) {
  const storage = createTextStorage({ [KEY]: text })
  const repository = createBrowserDesignRepository(
    () => storage,
    findTestCatalog
  )
  return { storage, repository }
}

function recordOf(stored: unknown): string {
  const changedAt = "2026-12-22T10:00:00.000Z"
  return JSON.stringify({ revision: "r", changedAt, design: stored })
}

it("reads what earlier versions of the app have stored", async () => {
  const { repository } = openWith(
    `{"revision":"r","changedAt":"2026-12-22T10:00:00.000Z","design":{"schemaVersion":1,"name":"Acme","style":"nova","catalogVersion":"test-1","tokens":{"shared":{},"light":{},"dark":{}},"rules":{}}}`
  )

  expect(await repository.load("a")).toMatchObject({
    ok: true,
    value: { design, revision: "r" },
  })
})

describe.each([
  ["nothing", "", "damaged", null],
  ["half a record", recordOf(design).slice(0, 90), "damaged", null],
  ["another value", "[]", "damaged", null],
  ["no design", recordOf(undefined), "damaged", null],
  [
    "a broken date",
    recordOf(design).replace("2026-12", "2026-13"),
    "damaged",
    "Acme",
  ],
  [
    "a design with a broken part",
    recordOf({ ...design, rules: 1 }),
    "damaged",
    "Acme",
  ],
  [
    "a design in a newer format",
    recordOf({ schemaVersion: 2, name: "Acme", motion: {} }),
    "newer-version",
    "Acme",
  ],
  [
    "a design for a newer catalog",
    recordOf({ ...design, catalogVersion: "test-2" }),
    "newer-version",
    "Acme",
  ],
])("stored data with %s", (_case, text, code, name) => {
  const refusal = { ok: false, error: { code } }

  it("is reported, and the other designs still work", async () => {
    const { repository } = openWith(text)
    await repository.save("b", { ...design, name: "Bolt" }, null)

    expect(await repository.load("a")).toMatchObject(refusal)
    expect(await repository.load("b")).toMatchObject({ ok: true })
    expect(await repository.list()).toMatchObject({
      ok: true,
      value: {
        designs: [{ id: "b", name: "Bolt" }],
        unreadable: [{ id: "a", name, error: { code } }],
      },
    })
  })

  it("is only ever changed by removing it", async () => {
    const { storage, repository } = openWith(text)

    for (const basedOn of ["r", null]) {
      expect(await repository.save("a", design, basedOn)).toMatchObject(refusal)
    }
    expect(storage.getItem(KEY)).toBe(text)

    await repository.remove("a")
    expect(storage.getItem(KEY)).toBeNull()
  })
})

it("says which part of a design is damaged", async () => {
  const { repository } = openWith(recordOf({ ...design, rules: 1 }))

  expect(await repository.load("a")).toMatchObject({
    error: { message: expect.stringContaining(`"rules"`) },
  })
})

it("leaves other data in the same storage alone", async () => {
  const storage = createTextStorage({ theme: "dark", "design/x": "{}" })
  const repository = createBrowserDesignRepository(
    () => storage,
    findTestCatalog
  )

  expect(await repository.list()).toEqual({
    ok: true,
    value: { designs: [], unreadable: [] },
  })
})

it.each(["QuotaExceededError", "NS_ERROR_DOM_QUOTA_REACHED"])(
  "keeps the last version when the storage is full (%s)",
  async (name) => {
    const { storage, repository } = openWith(recordOf(design))
    storage.setItem = () => {
      throw new DOMException("Full.", name)
    }

    expect(
      await repository.save("a", { ...design, name: "Bolt" }, "r")
    ).toMatchObject({ ok: false, error: { code: "full" } })
    expect(await repository.load("a")).toMatchObject({ value: { design } })
  }
)

it.each([
  [
    "blocks the storage",
    () => {
      throw new DOMException("Blocked.", "SecurityError")
    },
  ],
  ["has no storage", () => null as unknown as TextStorage],
])("says so when the browser %s", async (_case, openStorage) => {
  const repository = createBrowserDesignRepository(openStorage, findTestCatalog)

  for (const answer of [
    repository.list(),
    repository.load("a"),
    repository.save("a", design, null),
    repository.remove("a"),
  ]) {
    expect(await answer).toMatchObject({
      ok: false,
      error: { code: "unavailable" },
    })
  }
})

/** Works like `localStorage`, which these tests do not have. */
function createTextStorage(entries: Record<string, string> = {}): TextStorage {
  const items = new Map(Object.entries(entries))
  return {
    get length() {
      return items.size
    },
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  }
}
