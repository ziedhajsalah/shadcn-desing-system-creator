import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { fail } from "@/domain/result"
import type { StorageError } from "@/storage/design-repository"
import { createMemoryDesignRepository } from "@/storage/memory/memory-design-repository"
import { saveAsNew } from "./save-as-new"

const acme = createDesign(currentCatalog, "nova", "Acme")

describe("saveAsNew", () => {
  it("never changes a design that is there", async () => {
    const repository = createMemoryDesignRepository()
    await repository.save("a", acme, null)
    const edited = { ...acme, rules: { "cn-button": "h-9" } } as const

    const id = await saveAsNew(repository, edited)

    expect(await repository.load("a")).toMatchObject({
      value: { design: acme },
    })
    expect(await repository.load(id.ok ? id.value : "")).toMatchObject({
      value: { design: { ...edited, name: "Acme 2" } },
    })
  })

  it("keeps the name if no other design has it", async () => {
    const repository = createMemoryDesignRepository()

    const id = await saveAsNew(repository, acme)

    expect(await repository.load(id.ok ? id.value : "")).toMatchObject({
      value: { design: acme },
    })
  })

  it("says why it could not be saved", async () => {
    const full: StorageError = { code: "full", message: "It is full." }
    const repository = {
      ...createMemoryDesignRepository(),
      save: async () => fail(full),
    }

    expect(await saveAsNew(repository, acme)).toEqual(fail(full))
  })
})
