import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { DesignSystem } from "@/domain/design-schema"
import type { Result } from "@/domain/result"
import type { DesignRepository } from "./design-repository"

/**
 * What every repository has to do. `createPlace` makes a new, empty place for
 * designs. What it returns opens that place, and each call is like one more tab.
 *
 * The designs have to be ones that the repository's catalog knows.
 */
export function describeDesignRepository(
  name: string,
  design: DesignSystem,
  createPlace: () => () => DesignRepository
) {
  const acme = { ...design, name: "Acme" }
  const edited = {
    ...acme,
    tokens: { ...acme.tokens, light: { ring: "oklch(0.6 0.2 250)" } },
  }

  describe(`${name}, as every repository,`, () => {
    beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"] }))
    afterEach(() => void vi.useRealTimers())

    it("has nothing at first", async () => {
      const repository = createPlace()()

      expect(await list(repository)).toEqual({ designs: [], unreadable: [] })
      expect(await repository.load("a")).toMatchObject(refusal("not-found"))
    })

    it("loads the version that was saved last", async () => {
      const open = createPlace()
      const repository = open()
      const first = valueOf(await repository.save("a", acme, null))
      const second = valueOf(await repository.save("a", edited, first))

      expect(second).not.toBe(first)
      for (const tab of [repository, open()]) {
        expect(valueOf(await tab.load("a"))).toMatchObject({
          design: edited,
          revision: second,
        })
      }
    })

    it("lists the designs, the one that was changed last first", async () => {
      const repository = createPlace()()
      const [monday, tuesday, wednesday] = [21, 22, 23].map(
        (day) => new Date(Date.UTC(2026, 11, day))
      ) as [Date, Date, Date]
      vi.setSystemTime(monday)
      const revision = valueOf(await repository.save("a", acme, null))
      vi.setSystemTime(tuesday)
      await repository.save("b", { ...design, name: "Bolt" }, null)
      const { style, catalogVersion } = design

      expect((await list(repository)).designs).toEqual([
        { id: "b", name: "Bolt", style, catalogVersion, changedAt: tuesday },
        { id: "a", name: "Acme", style, catalogVersion, changedAt: monday },
      ])

      vi.setSystemTime(wednesday)
      await repository.save("a", { ...acme, name: "Acme 2" }, revision)

      expect((await list(repository)).designs).toEqual([
        {
          id: "a",
          name: "Acme 2",
          style,
          catalogVersion,
          changedAt: wednesday,
        },
        { id: "b", name: "Bolt", style, catalogVersion, changedAt: tuesday },
      ])
    })

    it("has a design as soon as someone asks to save it", async () => {
      const open = createPlace()

      void open().save("a", acme, null)

      expect(valueOf(await open().load("a")).design).toEqual(acme)
    })

    it("does not save over a version that the caller has not seen", async () => {
      const open = createPlace()
      const [here, elsewhere] = [open(), open()]
      const first = valueOf(await here.save("a", acme, null))
      const second = valueOf(await elsewhere.save("a", edited, first))

      for (const revision of [first, null]) {
        expect(await here.save("a", acme, revision)).toMatchObject(
          refusal("changed-elsewhere")
        )
      }
      expect(valueOf(await here.load("a"))).toMatchObject({
        design: edited,
        revision: second,
      })
    })

    it("removes a design, and does not bring it back by accident", async () => {
      const open = createPlace()
      const [here, elsewhere] = [open(), open()]
      const revision = valueOf(await here.save("a", acme, null))
      await here.save("b", acme, null)

      expect(await elsewhere.remove("a")).toMatchObject({ ok: true })
      expect(await here.save("a", edited, revision)).toMatchObject(
        refusal("not-found")
      )

      const { designs } = await list(here)
      expect(designs.map(({ id }) => id)).toEqual(["b"])
    })

    it("is fine with removing what is not there", async () => {
      expect(await createPlace()().remove("a")).toMatchObject({ ok: true })
    })
  })
}

async function list(repository: DesignRepository) {
  return valueOf(await repository.list())
}

function valueOf<T>(result: Result<T, { message: string }>): T {
  if (!result.ok) throw new Error(result.error.message)
  return result.value
}

function refusal(code: string) {
  return { ok: false, error: { code } }
}
