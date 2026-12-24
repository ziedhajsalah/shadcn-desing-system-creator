import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { MAX_DESIGN_FILE_BYTES, writeDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { unpackDesign } from "@/domain/link/unpack-design"
import { fail, ok } from "@/domain/result"
import type {
  DesignRepository,
  StorageErrorCode,
} from "@/storage/design-repository"
import { createMemoryDesignRepository } from "@/storage/memory/memory-design-repository"
import { openFile } from "./open-file"

const acme: DesignSystem = {
  ...createDesign(currentCatalog, "nova", "Acme"),
  rules: { "cn-button": "h-9" },
}

const fileOf = (design: unknown) =>
  new Blob([writeDesignFile(design as DesignSystem)])

const open = (file: Blob, repository = createMemoryDesignRepository()) =>
  openFile(file, repository, getCatalog)

describe("openFile", () => {
  it("saves the design at once, as a new one", async () => {
    const repository = createMemoryDesignRepository()
    const mine = { ...acme, rules: {} }
    await repository.save("mine", mine, null)

    const address = await open(fileOf(acme), repository)

    const id =
      address.ok && "search" in address.value ? address.value.search.design : ""
    expect(await repository.load(id)).toMatchObject({
      value: { design: { ...acme, name: "Acme 2" } },
    })
    expect(await repository.load("mine")).toMatchObject({
      value: { design: mine },
    })
  })

  it.each<StorageErrorCode>(["full", "unavailable"])(
    "opens the design as a link does if the storage is %s",
    async (code) => {
      const answer = async () => fail({ code, message: `It is ${code}.` })
      const broken: DesignRepository = {
        list: answer,
        load: answer,
        save: answer,
        remove: answer,
      }

      const address = await open(fileOf(acme), broken)

      const payload =
        address.ok && "hash" in address.value && address.value.hash
      expect(unpackDesign(payload || "", getCatalog)).toEqual(ok(acme))
    }
  )

  it("does not read more of a file than it needs", async () => {
    const huge = new Blob([" ".repeat(MAX_DESIGN_FILE_BYTES * 2)])
    const read: Array<number> = []
    const file = Object.assign(huge, {
      arrayBuffer: () => Promise.reject(new Error("All of it.")),
      slice: (start: number, end: number) => {
        read.push(end - start)
        return Blob.prototype.slice.call(huge, start, end)
      },
    })

    expect(await open(file)).toMatchObject({
      error: {
        message: expect.stringContaining("larger than a design can be"),
      },
    })
    expect(read).toEqual([MAX_DESIGN_FILE_BYTES + 1])
  })
})

describe("a file that cannot be opened", () => {
  const cases: ReadonlyArray<[string, Blob, RegExp, RegExp | null]> = [
    [
      "a picture",
      new Blob([Uint8Array.of(0x89, 0x50)]),
      /^This is not a/,
      null,
    ],
    ["an empty file", new Blob([]), /^This is not a design/, null],
    ["a zip", new Blob(["PK\u0003\u0004"]), /^This is a zip\. Unpack it/, null],
    [
      "the tokens for Figma",
      new Blob([`{ "color": {} }`]),
      /^This file has the theme for Figma\. Open the file design-system\.json/,
      null,
    ],
    [
      "a design in a newer format",
      fileOf({ ...acme, schemaVersion: 2 }),
      /^A newer version of this app probably made this file/,
      null,
    ],
    [
      "a design for a newer version of shadcn",
      fileOf({ ...acme, catalogVersion: "2999-01" }),
      /^A newer version of this app probably made this file/,
      null,
    ],
    [
      "a value that is not allowed",
      fileOf({ ...acme, rules: { "cn-button": "bg-[url(//example.com)]" } }),
      /^This file has something in it that this app does not know or allow/,
      /^Button, Base: .* uses "url\(\)"/,
    ],
  ]

  it.each(cases)("says so: %s", async (_case, file, message, detail) => {
    const repository = createMemoryDesignRepository()

    expect(await open(file, repository)).toEqual(
      fail({
        message: expect.stringMatching(message),
        detail: detail && expect.stringMatching(detail),
      })
    )
    expect(await repository.list()).toMatchObject({ value: { designs: [] } })
  })

  it("says so if the browser cannot read it", async () => {
    const gone = Object.assign(new Blob(["{}"]), {
      slice: () => ({ arrayBuffer: () => Promise.reject(new Error("Gone.")) }),
    })

    expect(await open(gone)).toMatchObject({
      error: { message: expect.stringMatching(/cannot read this file/) },
    })
  })

  it("never talks about a link", async () => {
    for (const [, file] of cases) {
      expect(JSON.stringify(await open(file))).not.toMatch(/link/i)
    }
  })
})
