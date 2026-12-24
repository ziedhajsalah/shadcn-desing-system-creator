import { describe, expect, it, vi } from "vitest"
import type { Catalog } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import {
  resetRules,
  resetTokens,
  setColorToken,
  setRule,
  setSharedToken,
} from "@/domain/edit-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"
import { HISTORY_LIMIT } from "./design-history"
import { createDesignStore } from "./design-store"

const unedited = createDesign(testCatalog, "nova", "Acme")

function openStore() {
  const store = createDesignStore(unedited, findTestCatalog)
  const radius = () => store.getState().design.tokens.shared.radius
  const setRadius = (value: string) => setSharedToken("radius", value)
  return { store, radius, setRadius }
}

describe("createDesignStore", () => {
  it("starts with the given design and nothing to undo", () => {
    const { store } = openStore()

    expect(store.getState()).toEqual({ design: unedited, past: [], future: [] })
  })

  it("throws for a design that needs another catalog", () => {
    const design = { ...unedited, catalogVersion: "2020-01" }

    expect(() => createDesignStore(design, findTestCatalog)).toThrow("2020-01")
  })
})

describe("undo and redo", () => {
  it("go through every kind of edit, one at a time", () => {
    const { store } = openStore()
    const designs = [store.getState().design]
    for (const change of [
      setSharedToken("radius", "1rem"),
      setColorToken("light", "primary", "red"),
      setColorToken("dark", "primary", "blue"),
      setRule("cn-button", "rounded-none"),
      resetTokens(["primary"]),
      resetRules(["cn-button"]),
    ]) {
      store.edit(change)
      designs.push(store.getState().design)
    }

    const undone = designs.map(() => {
      const { design } = store.getState()
      store.undo()
      return design
    })
    expect(undone).toEqual([...designs].reverse())
    expect(store.getState().design).toBe(unedited)

    const redone = designs.map(() => {
      const { design } = store.getState()
      store.redo()
      return design
    })
    expect(redone).toEqual(designs)
  })

  it("does nothing when there is nothing to undo or redo", () => {
    const { store } = openStore()
    const before = store.getState()

    store.undo()
    store.redo()

    expect(store.getState()).toBe(before)
  })

  it("cannot redo after a new edit", () => {
    const { store, radius, setRadius } = openStore()
    store.edit(setRadius("1rem"))
    store.undo()
    store.edit(setRadius("2rem"))

    store.redo()

    expect(radius()).toBe("2rem")
  })

  it("keeps a limited number of steps", () => {
    const { store, radius, setRadius } = openStore()
    for (let step = 1; step <= HISTORY_LIMIT + 5; step++) {
      store.edit(setRadius(`${step}px`))
    }
    expect(store.getState().past).toHaveLength(HISTORY_LIMIT)

    for (let step = 0; step < HISTORY_LIMIT + 5; step++) store.undo()

    expect(radius()).toBe("5px")
  })
})

describe("an edit that changes nothing", () => {
  it("is not a step, and nobody hears of it", () => {
    const { store, setRadius } = openStore()
    store.edit(setRadius("1rem"))
    const listener = vi.fn()
    store.subscribe(listener)

    store.edit(setRadius("1rem"))

    expect(listener).not.toHaveBeenCalled()
    expect(store.getState().past).toHaveLength(1)
  })

  it("includes setting a starting value", () => {
    const { store, setRadius } = openStore()

    store.edit(setRadius("0.625rem"))

    expect(store.getState().design).toBe(unedited)
    expect(store.getState().past).toEqual([])
  })
})

describe("a group of edits", () => {
  it("is one step, but each edit shows at once", () => {
    const { store, radius, setRadius } = openStore()
    store.edit(setRadius("1px"))
    const drag = store.createGroup()
    const seen: Array<string | undefined> = []
    store.subscribe(() => seen.push(radius()))

    for (const value of ["2px", "3px", "4px"]) {
      store.edit(setRadius(value), drag)
    }
    drag.end()
    store.undo()
    store.redo()

    expect(seen).toEqual(["2px", "3px", "4px", "1px", "4px"])
  })

  it("can change several things", () => {
    const { store, setRadius } = openStore()
    const drag = store.createGroup()

    store.edit(setRadius("1px"), drag)
    store.edit(setRule("cn-button", "h-1"), drag)
    store.undo()

    expect(store.getState().design).toBe(unedited)
  })

  it("starts a new step after it ends", () => {
    const { store, radius, setRadius } = openStore()
    const drag = store.createGroup()
    store.edit(setRadius("1px"), drag)
    drag.end()
    store.edit(setRadius("2px"), drag)

    store.undo()

    expect(radius()).toBe("1px")
  })

  it.each([
    [
      "an edit outside it",
      (store) => store.edit(setSharedToken("spacing", "1px")),
    ],
    [
      "an edit of another group",
      (store) =>
        store.edit(setSharedToken("spacing", "1px"), store.createGroup()),
    ],
  ] satisfies Array<
    [string, (store: ReturnType<typeof createDesignStore>) => void]
  >)("ends with %s", (_, interrupt) => {
    const { store, radius, setRadius } = openStore()
    const typing = store.createGroup()
    store.edit(setRadius("1px"), typing)
    interrupt(store)
    store.edit(setRadius("2px"), typing)

    store.undo()

    expect(radius()).toBe("1px")
    expect(store.getState().design.tokens.shared.spacing).toBe("1px")
  })

  it("ends with an undo", () => {
    const { store, radius, setRadius } = openStore()
    const drag = store.createGroup()
    store.edit(setRadius("1px"), drag)
    store.undo()
    store.edit(setRadius("2px"), drag)

    store.undo()

    expect(radius()).toBeUndefined()
    expect(store.getState().past).toEqual([])
  })

  it("is not ended by another group", () => {
    const { store, setRadius } = openStore()
    const drag = store.createGroup()
    store.edit(setRadius("1px"), drag)

    store.createGroup().end()
    store.edit(setRadius("2px"), drag)

    expect(store.getState().past).toHaveLength(1)
  })

  it("is not a step when it ends where it began", () => {
    const { store, radius, setRadius } = openStore()
    store.edit(setRadius("1px"))
    store.edit(setRadius("2px"))
    store.undo()
    const before = store.getState()
    const drag = store.createGroup()

    for (const value of ["8px", "9px", "1px"]) {
      store.edit(setRadius(value), drag)
    }

    // Also what was undone before the drag can still be redone.
    expect(store.getState()).toBe(before)
    store.redo()
    expect(radius()).toBe("2px")
  })

  it("can move on after it came back to where it began", () => {
    const { store, setRadius } = openStore()
    const drag = store.createGroup()
    for (const value of ["8px", "0.625rem", "9px"]) {
      store.edit(setRadius(value), drag)
    }
    expect(store.getState().past).toHaveLength(1)

    store.undo()

    expect(store.getState().design).toBe(unedited)
  })
})

it("tells listeners about the new design after an edit, an undo and a redo", () => {
  const { store, setRadius } = openStore()
  const saved: Array<string> = []
  const stop = store.subscribe(({ design }) =>
    saved.push(JSON.stringify(design.tokens.shared))
  )

  store.edit(setRadius("1px"))
  store.undo()
  store.redo()
  stop()
  store.undo()

  expect(saved).toEqual([`{"radius":"1px"}`, "{}", `{"radius":"1px"}`])
})

it("compares each edit with the version that the design has then", () => {
  const [style] = testCatalog.styles
  const radius = "2rem"
  const { tokens } = style!
  const newest: Catalog = {
    ...testCatalog,
    version: "test-2",
    styles: [
      {
        ...style!,
        tokens: { ...tokens, shared: { ...tokens.shared, radius } },
      },
    ],
  }
  const store = createDesignStore(unedited, (version) =>
    version === newest.version ? newest : findTestCatalog(version)
  )
  const shared = () => store.getState().design.tokens.shared
  const upgraded = createDesign(newest, "nova", "Acme")

  store.edit(() => upgraded)
  expect(store.catalogOf(store.getState().design)).toBe(newest)
  // What the new version starts with is no change, unlike the old value.
  store.edit(setSharedToken("radius", radius))
  expect(store.getState().design).toEqual(upgraded)
  store.edit(setSharedToken("radius", tokens.shared.radius))
  expect(shared()).toEqual({ radius: tokens.shared.radius })

  store.undo()
  store.undo()
  expect(store.getState().design).toBe(unedited)
  expect(store.catalogOf(store.getState().design)).toBe(testCatalog)
  store.edit(setSharedToken("radius", radius))
  expect(shared()).toEqual({ radius })
})
