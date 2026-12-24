import { exec, execFile } from "node:child_process"
import {
  copyFile,
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { preview } from "vite"

const REPOSITORY = fileURLToPath(new URL("..", import.meta.url))
const TEMPLATE = fileURLToPath(new URL("project", import.meta.url))
const NEW_PROJECTS = fileURLToPath(new URL("new-projects", import.meta.url))
const SAMPLES = join(REPOSITORY, "src/preview/page/samples")

const run = promisify(execFile)
const runInShell = promisify(exec)

/** A copy of `project`, which a test can change. */
export interface TargetProject {
  readonly folder: string
  /** Its CSS file, which has the theme. */
  readonly cssFile: string
  /** Runs `shadcn add <link>` and returns what it printed. */
  add: (link: string) => Promise<string>
  /** Runs a script of the project's package.json. */
  runScript: (name: "typecheck" | "build") => Promise<void>
  /** Runs a command that the app gives to copy, in the project's folder. */
  runCopied: (command: string) => Promise<void>
  /** Makes the CSS file what it was in the new project. */
  resetCss: () => Promise<void>
  /** Makes the CSS file what it is in a new project of this style. */
  startWithCssOf: (styleId: string) => Promise<void>
  /**
   * Serves the built project. Returns its address. `/` uses every component, and
   * `/samples` shows the examples of the preview page.
   */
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
  await copySamples(join(folder, "src/samples"))
  await run("npm", ["ci", "--no-audit", "--no-fund"], { cwd: folder })

  const cssFile = join(folder, "src/index.css")
  const cleanUp = [() => rm(folder, { recursive: true, force: true })]
  return {
    folder,
    cssFile,
    add: async (link) => {
      // --no: use the version in our package-lock.json, never download one.
      const command = ["--no", "--", "shadcn", "add", link]
      const options = ["--yes", "--overwrite", "--cwd", folder]
      const { stdout, stderr } = await run("npx", [...command, ...options], {
        cwd: REPOSITORY,
        // Nothing listens here, so the test fails if the install needs anything
        // from shadcn's own registry.
        env: { ...personsEnvironment(), REGISTRY_URL: "http://127.0.0.1:9" },
      })
      return stdout + stderr
    },
    runScript: async (name) => {
      await run("npm", ["run", name], { cwd: folder })
    },
    runCopied: async (command) => {
      await runInShell(command, { cwd: folder, env: personsEnvironment() })
    },
    resetCss: () => copyFile(join(TEMPLATE, "src/index.css"), cssFile),
    startWithCssOf: (styleId) =>
      copyFile(join(NEW_PROJECTS, `${styleId}.css`), cssFile),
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

/**
 * Vite's server sets NODE_ENV to "production" in our process. A person's shell
 * does not have it, and with it npm removes the project's devDependencies.
 */
function personsEnvironment(): NodeJS.ProcessEnv {
  const { NODE_ENV: _, ...environment } = process.env
  return environment
}

/**
 * Copies the examples of the preview page, so that both pages show the same. Here
 * they use the installed components.
 */
async function copySamples(folder: string): Promise<void> {
  const names = (await readdir(SAMPLES, { recursive: true })).filter((name) =>
    /(?<!\.test)\.tsx?$/.test(name)
  )
  await Promise.all(
    names.map(async (name) => {
      const source = await readFile(join(SAMPLES, name), "utf8")
      const copy = join(folder, name)
      await mkdir(dirname(copy), { recursive: true })
      await writeFile(
        copy,
        source.replaceAll(/@\/catalog\/[^/]+\/preview\//g, "@/components/ui/")
      )
    })
  )
}
