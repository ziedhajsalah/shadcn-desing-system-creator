import { existsSync, readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { catalogs, getCatalog } from "@/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import type { FontSelection } from "@/domain/theme-fonts"
import { respondToFont } from "@/export/respond-to-font.server"
import { respondToInstall } from "@/export/respond-to-install.server"
import type { RegistryItem } from "@/export/shadcn.server"
import { edited, overlapping } from "../../../install-test/designs"

/*
 * People keep links for years. For each version of shadcn's files, a folder here
 * has a link and everything that it installed when the version was new. If a test
 * fails, old links now install something else. Then the change is wrong, and not
 * the files here.
 *
 * Vitest writes the folder of a version that has none yet. It does not in CI.
 */

const ORIGIN = "https://example.com"

/** With the folders, so that nobody drops a version that links still name. */
const versions = new Set([
  ...readdirSync(import.meta.dirname, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => name),
  ...catalogs.map(({ version }) => version),
])

describe.each([...versions])("a link of %s", (version) => {
  const file = (name: string) => `${import.meta.dirname}/${version}/${name}`

  it("opens the same design", async () => {
    const design = unpackDesign(await readLink(file("link.txt")), getCatalog)

    if (!design.ok) throw new Error(design.error.message)
    expect(design.value.catalogVersion).toBe(version)
    await expectFile(design.value, file("design.json"))
  })

  it("installs the same files", async () => {
    const link = await readLink(file("link.txt"))
    const { files = [], ...item } = await install(link, "changed")

    await expectFile(item, file("item.json"))
    expect(files.length).toBeGreaterThan(0)
    for (const { path, content = "" } of files) {
      // Not as code, or our own checks would read it.
      await expect(content).toMatchFileSnapshot(file(`${path}.txt`))
    }
    await expectFile(await readFonts(item), file("fonts.json"))
  })

  it("installs the same with every font", async () => {
    const link = await readLink(file("link.txt"))
    const { files: _, ...item } = await install(link, "all")

    await expectFile(item, file("all-fonts/item.json"))
    await expectFile(await readFonts(item), file("all-fonts/fonts.json"))
  })
})

/** The link in a file. Makes one if there is none, but never changes it. */
async function readLink(path: string): Promise<string> {
  if (existsSync(path)) return readFileSync(path, "utf8")
  const link = linkTo(manyChanges())
  await expect(link).toMatchFileSnapshot(path)
  return link
}

/** For the newest version: a design with every kind of change. */
function manyChanges(): DesignSystem {
  // Without a body font of its own, so that asking for every font gives more.
  const { "font-sans": _, ...shared } = edited.tokens.shared
  return {
    ...edited,
    name: "Old link",
    tokens: { ...edited.tokens, shared },
    rules: { ...edited.rules, ...overlapping.rules },
  }
}

function linkTo(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

async function install(
  link: string,
  fonts: FontSelection
): Promise<RegistryItem> {
  const response = await respondToInstall(link, { origin: ORIGIN, fonts })
  expect(response.status).toBe(200)
  return response.json()
}

/** What the CLI gets for each font that an item names, by its address. */
async function readFonts({ registryDependencies = [] }: Partial<RegistryItem>) {
  const answers = registryDependencies.map(async (address) => {
    const [version = "", token = "", font = ""] = address
      .replace(`${ORIGIN}/r/fonts/`, "")
      .split("/")
    return [address, await respondToFont(version, token, font).json()]
  })
  return Object.fromEntries(await Promise.all(answers))
}

async function expectFile(value: unknown, path: string) {
  await expect(`${JSON.stringify(value, null, 2)}\n`).toMatchFileSnapshot(path)
}
