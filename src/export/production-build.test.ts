import { execFile } from "node:child_process"
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"
import { renderToStaticMarkup } from "react-dom/server"
import { afterAll, beforeAll, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { iconSets } from "@/catalog/icons"
import { createTestCatalog } from "@/catalog/test-version/create-test-catalog"

let folder: string
beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "production-build-"))
  // The lock stops a second build of this project from running at the same
  // time. This one writes to its own folder, so both can.
  const build = ["vite", "build", "--bypass-lock", "--outDir", folder]
  await promisify(execFile)("npx", build, {
    env: { ...process.env, NODE_ENV: "production" },
  })
}, 60_000)
afterAll(() => rm(folder, { recursive: true }))

// vite.config.ts makes the build itself fail when browser code imports the
// compiler. This also covers what that rule does not see, such as web workers.
it("keeps shadcn's compiler out of the browser", async () => {
  // A method the compiler calls. Minifiers do not rename those, so any copy of the
  // compiler contains it.
  const trace = "applyTextChanges"
  const compiler = createRequire(import.meta.url).resolve("shadcn/utils")
  expect(await readFile(compiler, "utf8")).toContain(trace)

  expect(await filesWith([trace], join(folder, "client"))).toEqual([])
})

// The home page and the editor have icons of their own, from Lucide.
it.each(["hugeicons", "phosphor"] as const)(
  "only loads the icons of %s in the preview",
  async (library) => {
    const icon = iconSets[library](
      { lucide: "XIcon", hugeicons: "Cancel01Icon", phosphor: "XIcon" },
      {}
    )
    const [, shape] = / d="([^"]+)"/.exec(renderToStaticMarkup(icon)) ?? []
    expect(shape).toBeDefined()

    expect(await filesWith([shape!], join(folder, "client"))).toEqual([
      expect.stringMatching(/^preview-/),
    ])
  }
)

it("has nothing of the version for tests", async () => {
  const { version, styles, components, fonts } =
    createTestCatalog(currentCatalog)
  const names = [
    ...styles.flatMap(({ rules }) => Object.keys(rules)),
    ...components.flatMap(({ parts }) => parts.map(({ label }) => label)),
    ...fonts.map(({ label }) => label),
  ]
  const current = JSON.stringify(currentCatalog)
  const traces = names.filter((name) => !current.includes(name))
  // One rule and one font are only there. That proves that the filter works.
  expect(traces.length).toBeGreaterThan(2)

  expect(await filesWith([version, ...traces], folder)).toEqual([])
})

/** The code and the styles in a folder that have one of these texts in them. */
async function filesWith(
  texts: ReadonlyArray<string>,
  root: string
): Promise<Array<string>> {
  const files = (
    await readdir(root, { recursive: true, withFileTypes: true })
  ).filter(({ name }) => /\.(js|css)$/.test(name))
  expect(files.length).toBeGreaterThan(0)

  const found: Array<string> = []
  for (const { name, parentPath } of files) {
    const content = await readFile(join(parentPath, name), "utf8")
    found.push(
      ...texts
        .filter((text) => content.includes(text))
        .map((text) => `${name}: ${text}`)
    )
  }
  return found
}
