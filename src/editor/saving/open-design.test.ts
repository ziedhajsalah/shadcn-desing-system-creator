import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { packDesign } from "@/domain/link/pack-design"
import { fail, ok } from "@/domain/result"
import type {
  DesignRepository,
  StorageError,
} from "@/storage/design-repository"
import { createMemoryDesignRepository } from "@/storage/memory/memory-design-repository"
import { DEFAULT_START } from "./new-design"
import { findLastEdited, openDesign } from "./open-design"

const acme = createDesign(currentCatalog, "nova", "Acme")

function payloadOf(design: typeof acme) {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

/** A repository in which nothing can be read. */
function broken(code: StorageError["code"]): DesignRepository {
  const answer = async () => fail({ code, message: `It is ${code}.` })
  return { list: answer, load: answer, save: answer, remove: answer }
}

describe("openDesign", () => {
  it("opens a stored design, whatever else the address says", async () => {
    const repository = createMemoryDesignRepository()
    const revision = await repository.save("a", acme, null)
    const other = payloadOf({ ...acme, name: "Other" })

    for (const start of [null, DEFAULT_START, { payload: other }]) {
      expect(await openDesign(repository, "a", start)).toMatchObject({
        ok: true,
        value: {
          design: acme,
          nameInLink: null,
          revision: revision.ok && revision.value,
          problem: null,
        },
      })
    }
  })

  it("starts a new design, and does not store it", async () => {
    const repository = createMemoryDesignRepository()
    await repository.save("a", { ...acme, name: "My design" }, null)

    expect(await openDesign(repository, "b", { style: "nova" })).toEqual(
      ok({
        design: { ...acme, name: "My design 2" },
        nameInLink: null,
        revision: null,
        problem: null,
      })
    )
    expect(await repository.load("b")).toMatchObject({ ok: false })
  })

  it("starts from the design in a link, and does not store it", async () => {
    const repository = createMemoryDesignRepository()
    await repository.save("a", acme, null)

    expect(
      await openDesign(repository, "b", { payload: payloadOf(acme) })
    ).toEqual(
      ok({
        design: { ...acme, name: "Acme 2" },
        nameInLink: "Acme",
        revision: null,
        problem: null,
      })
    )
    expect(await repository.load("a")).toMatchObject({
      value: { design: acme },
    })
    expect(await repository.load("b")).toMatchObject({ ok: false })
  })

  it.each([
    ["no such design", null, "not-found"],
    ["an unknown style", { style: "x" }, "unknown-style"],
    ["a damaged link", { payload: "x" }, "broken-link"],
  ])("fails with %s", async (_case, start, code) => {
    expect(
      await openDesign(createMemoryDesignRepository(), "a", start)
    ).toMatchObject({ ok: false, error: { code } })
  })

  it.each(["damaged", "newer-version"] as const)(
    "does not start a new design in place of one that is %s",
    async (code) => {
      expect(await openDesign(broken(code), "a", DEFAULT_START)).toMatchObject({
        ok: false,
        error: { code },
      })
    }
  )

  it("starts a new design without storage, and says so", async () => {
    expect(
      await openDesign(broken("unavailable"), "a", DEFAULT_START)
    ).toMatchObject({
      ok: true,
      value: { revision: null, problem: { code: "unavailable" } },
    })
  })
})

describe("findLastEdited", () => {
  const summary = {
    style: "nova",
    catalogVersion: "test-1",
    changedAt: new Date(),
  }
  const unreadable = {
    id: "x",
    name: null,
    error: { code: "damaged" as const, message: "Damaged." },
  }

  it.each([
    [[], [], null],
    [[{ ...summary, id: "a", name: "A" }], [unreadable], "a"],
    [[], [unreadable], "x"],
  ])("with %j and %j", async (designs, damaged, id) => {
    const repository: DesignRepository = {
      ...createMemoryDesignRepository(),
      list: async () => ok({ designs, unreadable: damaged }),
    }

    expect(await findLastEdited(repository)).toBe(id)
  })

  it("finds nothing without storage", async () => {
    expect(await findLastEdited(broken("unavailable"))).toBeNull()
  })
})
