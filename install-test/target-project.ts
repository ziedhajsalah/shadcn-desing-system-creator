import { execFile } from "node:child_process"
import { cp, mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { preview } from "vite"

const REPOSITORY = fileURLToPath(new URL("..", import.meta.url))
const TEMPLATE = fileURLToPath(new URL("project", import.meta.url))

const run = promisify(execFile)

/** A copy of `project`, which a test can change. */
export interface TargetProject {
  readonly folder: string
  /** Runs `shadcn add <link>` and returns what it printed. */
  add: (link: string) => Promise<string>
  /** Runs a script of the project's package.json. */
  runScript: (name: "typecheck" | "build") => Promise<void>
  /** Serves the built project. Returns its address. */
  serve: () => Promise<string>
  /** Stops the server and deletes the folder. */
  remove: () => Promise<void>
}

export async function createTargetProject(): Promise<TargetProject> {
  // Outside this repository. Inside it, a package that the project lacks would
  // be found in our own node_modules.
  const folder = await mkdtemp(join(tmpdir(), "install-test-"))
  const isSource = (path: string) => !/[\\/](node_modules|dist)$/.test(path)
  await cp(TEMPLATE, folder, { recursive: true, filter: isSource })
  await run("npm", ["ci", "--no-audit", "--no-fund"], { cwd: folder })

  const cleanUp = [() => rm(folder, { recursive: true, force: true })]
  return {
    folder,
    add: async (link) => {
      // --no: use the version in our package-lock.json, never download one.
      const command = ["--no", "--", "shadcn", "add", link]
      const options = ["--yes", "--overwrite", "--cwd", folder]
      const { stdout, stderr } = await run("npx", [...command, ...options], {
        cwd: REPOSITORY,
        // Nothing listens here, so the test fails if the install needs anything
        // from shadcn's own registry.
        env: { ...process.env, REGISTRY_URL: "http://127.0.0.1:9" },
      })
      return stdout + stderr
    },
    runScript: async (name) => {
      await run("npm", ["run", name], { cwd: folder })
    },
    serve: async () => {
      const server = await preview({
        root: folder,
        configFile: false,
        logLevel: "error",
        // Any free port.
        preview: { port: 0 },
      })
      cleanUp.unshift(() => server.close())
      const address = server.resolvedUrls?.local[0]
      if (!address) throw new Error("The project's server has no address.")
      return address
    },
    remove: async () => {
      for (const step of cleanUp) await step()
    },
  }
}
