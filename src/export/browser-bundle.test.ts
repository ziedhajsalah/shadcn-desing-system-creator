import { execFile } from "node:child_process"
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"
import { afterAll, beforeAll, expect, it } from "vitest"

/**
 * A method the compiler calls. Minifiers do not rename those, so any copy of
 * the compiler contains it.
 */
const TRACE = "applyTextChanges"

let folder: string
beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "browser-bundle-"))
})
afterAll(() => rm(folder, { recursive: true }))

// vite.config.ts makes the build itself fail when browser code imports the
// compiler. This also covers what that rule does not see, such as web workers.
it("keeps shadcn's compiler out of the browser", async () => {
  const compiler = createRequire(import.meta.url).resolve("shadcn/utils")
  expect(await readFile(compiler, "utf8")).toContain(TRACE)

  // The lock stops a second build of this project from running at the same
  // time. This one writes to its own folder, so both can.
  const build = ["vite", "build", "--bypass-lock", "--outDir", folder]
  await promisify(execFile)("npx", build, {
    env: { ...process.env, NODE_ENV: "production" },
  })

  const files = await readdir(join(folder, "client"), {
    recursive: true,
    withFileTypes: true,
  })
  const scripts = files.filter(({ name }) => name.endsWith(".js"))
  expect(scripts.length).toBeGreaterThan(0)
  for (const { name, parentPath } of scripts) {
    const text = await readFile(join(parentPath, name), "utf8")
    expect(text.includes(TRACE), name).toBe(false)
  }
}, 60_000)
