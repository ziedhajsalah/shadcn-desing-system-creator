import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createDesign } from "@/domain/create-design"
import { setSharedToken } from "@/domain/edit-design"
import { fail } from "@/domain/result"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"
import { createDesignStore } from "@/editor/state/design-store"
import type {
  DesignRepository,
  Revision,
  StorageError,
} from "@/storage/design-repository"
import { createMemoryDesignRepository } from "@/storage/memory/memory-design-repository"
import { SAVE_DELAY, createAutosave } from "./autosave"

const unedited = createDesign(testCatalog, "nova", "Acme")
const setRadius = (value: string) => setSharedToken("radius", value)
const FULL: StorageError = { code: "full", message: "Full." }

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

/** An open tab with the design "a". */
function openTab(
  repository: DesignRepository,
  { design = unedited, revision = null as Revision | null } = {}
) {
  const store = createDesignStore(design, findTestCatalog)
  const autosave = createAutosave({
    repository,
    id: "a",
    designStore: store,
    revision,
  })
  const stop = autosave.start()
  const radius = () => store.getState().design.tokens.shared.radius
  return { store, autosave, stop, radius }
}

async function storedRadius(repository: DesignRepository) {
  const stored = await repository.load("a")
  return stored.ok
    ? stored.value.design.tokens.shared.radius
    : stored.error.code
}

/** Two tabs that opened the same version. */
async function openTwoTabs() {
  const repository = createMemoryDesignRepository()
  const saved = await repository.save("a", unedited, null)
  if (!saved.ok) throw new Error(saved.error.message)
  const open = () => openTab(repository, { revision: saved.value })
  return { repository, here: open(), elsewhere: open() }
}

describe("an edit", () => {
  it("is saved soon, and a design without edits is not saved", async () => {
    const repository = createMemoryDesignRepository()
    const { store, autosave } = openTab(repository)
    await vi.advanceTimersByTimeAsync(SAVE_DELAY * 10)
    expect(await storedRadius(repository)).toBe("not-found")
    expect(autosave.getState().isStored).toBe(false)

    store.edit(setRadius("1px"))
    expect(autosave.getState().hasUnsavedEdits).toBe(true)
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(await storedRadius(repository)).toBe("1px")
    expect(autosave.getState()).toEqual({
      isStored: true,
      hasUnsavedEdits: false,
      problem: null,
    })
  })

  it("is saved during a long drag, but not at each step", async () => {
    const repository = createMemoryDesignRepository()
    const save = vi.spyOn(repository, "save")
    const { store } = openTab(repository)
    const drag = store.createGroup()

    for (let step = 1; step <= 200; step++) {
      store.edit(setRadius(`${step}px`), drag)
      await vi.advanceTimersByTimeAsync(10)
    }
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(save).toHaveBeenCalledTimes(4)
    expect(await storedRadius(repository)).toBe("200px")
  })

  it("is saved after an undo and a redo too", async () => {
    const repository = createMemoryDesignRepository()
    const { store } = openTab(repository)
    store.edit(setRadius("1px"))
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    store.undo()
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)
    expect(await storedRadius(repository)).toBeUndefined()

    store.redo()
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)
    expect(await storedRadius(repository)).toBe("1px")
  })

  it("that is undone at once leaves nothing behind", async () => {
    const repository = createMemoryDesignRepository()
    const { store, autosave } = openTab(repository)

    store.edit(setRadius("1px"))
    store.undo()
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(await storedRadius(repository)).toBe("not-found")
    expect(autosave.getState().hasUnsavedEdits).toBe(false)
  })
})

describe("when the page may close", () => {
  it.each(["saveNow", "stop"] as const)(
    "%s hands over the last edit before it returns",
    (way) => {
      const repository = createMemoryDesignRepository()
      const save = vi.spyOn(repository, "save")
      const { store, autosave, stop } = openTab(repository)
      store.edit(setRadius("1px"))
      expect(save).not.toHaveBeenCalled()

      if (way === "stop") stop()
      else void autosave.saveNow()

      expect(save).toHaveBeenCalledOnce()
    }
  )

  it("saves nothing twice", async () => {
    const repository = createMemoryDesignRepository()
    const save = vi.spyOn(repository, "save")
    const { store, autosave, stop } = openTab(repository)
    store.edit(setRadius("1px"))

    await Promise.all([autosave.saveNow(), autosave.saveNow()])
    stop()
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(save).toHaveBeenCalledOnce()
  })
})

it("saves edits that are made during a slow save right after it", async () => {
  const memory = createMemoryDesignRepository()
  const slow: DesignRepository = {
    ...memory,
    save: async (...design) => {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      return memory.save(...design)
    },
  }
  const { store, autosave } = openTab(slow)

  store.edit(setRadius("1px"))
  await vi.advanceTimersByTimeAsync(SAVE_DELAY)
  store.edit(setRadius("2px"))
  await vi.advanceTimersByTimeAsync(2000)
  expect(await storedRadius(memory)).toBe("1px")
  expect(autosave.getState().hasUnsavedEdits).toBe(true)

  await vi.advanceTimersByTimeAsync(2000)
  expect(await storedRadius(memory)).toBe("2px")
  expect(autosave.getState()).toMatchObject({
    hasUnsavedEdits: false,
    problem: null,
  })
})

describe("when saving fails", () => {
  function openFullTab() {
    const memory = createMemoryDesignRepository()
    const room = { isFull: true }
    const repository: DesignRepository = {
      ...memory,
      save: async (...design) =>
        room.isFull ? fail(FULL) : memory.save(...design),
    }
    return { memory, room, ...openTab(repository) }
  }

  it("says why, and tries again with the next edit", async () => {
    const { memory, room, store, autosave } = openFullTab()
    store.edit(setRadius("1px"))
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)
    expect(autosave.getState()).toEqual({
      isStored: false,
      hasUnsavedEdits: true,
      problem: FULL,
    })

    room.isFull = false
    store.edit(setRadius("2px"))
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(await storedRadius(memory)).toBe("2px")
    expect(autosave.getState()).toMatchObject({
      hasUnsavedEdits: false,
      problem: null,
    })
  })

  it("has no problem left after an undo to what is stored", async () => {
    const { room, store, autosave } = openFullTab()
    room.isFull = false
    store.edit(setRadius("1px"))
    await autosave.saveNow()
    room.isFull = true
    store.edit(setRadius("2px"))
    await autosave.saveNow()
    expect(autosave.getState().problem).toBe(FULL)

    store.undo()
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)

    expect(autosave.getState()).toMatchObject({
      hasUnsavedEdits: false,
      problem: null,
    })
  })
})

describe("two tabs with the same design", () => {
  it("do not overwrite each other", async () => {
    const { repository, here, elsewhere } = await openTwoTabs()
    elsewhere.store.edit(setRadius("2px"))
    await elsewhere.autosave.saveNow()

    here.store.edit(setRadius("1px"))
    await here.autosave.saveNow()
    // Not on the second try either.
    here.store.edit(setRadius("3px"))
    await here.autosave.saveNow()

    expect(await storedRadius(repository)).toBe("2px")
    expect(here.radius()).toBe("3px")
    expect(here.autosave.getState()).toMatchObject({
      hasUnsavedEdits: true,
      problem: { code: "changed-elsewhere" },
    })
  })

  it("can go on with the other version, and undo that", async () => {
    const { repository, here, elsewhere } = await openTwoTabs()
    elsewhere.store.edit(setRadius("2px"))
    await elsewhere.autosave.saveNow()
    here.store.edit(setRadius("1px"))
    await here.autosave.saveNow()

    await here.autosave.takeStored()
    expect(here.radius()).toBe("2px")
    expect(here.autosave.getState()).toMatchObject({
      hasUnsavedEdits: false,
      problem: null,
    })

    here.store.undo()
    expect(here.radius()).toBe("1px")
    await vi.advanceTimersByTimeAsync(SAVE_DELAY)
    expect(await storedRadius(repository)).toBe("1px")
  })

  it("catch up when nothing would be lost", async () => {
    const { repository, here, elsewhere } = await openTwoTabs()
    elsewhere.store.edit(setRadius("2px"))
    await elsewhere.autosave.saveNow()

    await here.autosave.catchUp()
    expect(here.radius()).toBe("2px")

    // It continues that version now, so it can be saved.
    here.store.edit(setRadius("3px"))
    await here.autosave.saveNow()
    expect(await storedRadius(repository)).toBe("3px")
  })

  it("do not catch up over an edit, not even one made meanwhile", async () => {
    const { here, elsewhere } = await openTwoTabs()
    elsewhere.store.edit(setRadius("2px"))
    await elsewhere.autosave.saveNow()

    const catchingUp = here.autosave.catchUp()
    here.store.edit(setRadius("1px"))
    await catchingUp
    await here.autosave.catchUp()

    expect(here.radius()).toBe("1px")
  })

  it("do not go back when a save overtakes catching up", async () => {
    const { repository, here, elsewhere } = await openTwoTabs()
    elsewhere.store.edit(setRadius("2px"))
    await elsewhere.autosave.saveNow()
    await here.autosave.catchUp()

    // A slow repository, which answers with what it had at the start.
    const old = await repository.load("a")
    let answer = () => {}
    vi.spyOn(repository, "load").mockReturnValueOnce(
      new Promise((resolve) => {
        answer = () => resolve(old)
      })
    )
    const catchingUp = here.autosave.catchUp()
    here.store.edit(setRadius("3px"))
    await here.autosave.saveNow()
    answer()
    await catchingUp

    expect(here.radius()).toBe("3px")
  })

  it("add no step when there is nothing to catch up with", async () => {
    const { here } = await openTwoTabs()

    await here.autosave.catchUp()

    expect(here.store.getState().past).toEqual([])
  })

  it("do not bring back a design that one of them deleted", async () => {
    const { repository, here } = await openTwoTabs()
    await repository.remove("a")

    await here.autosave.catchUp()
    expect(here.autosave.getState().problem).toBeNull()
    here.store.edit(setRadius("1px"))
    await here.autosave.saveNow()

    expect(await storedRadius(repository)).toBe("not-found")
    expect(here.autosave.getState()).toMatchObject({
      hasUnsavedEdits: true,
      problem: { code: "not-found" },
    })
  })
})
