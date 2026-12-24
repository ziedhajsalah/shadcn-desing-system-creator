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
import type { IconLibraryId, StyleId } from "@/domain/catalog"
import { finishComponent } from "@/export/shadcn.server"
import { isOfStyle, readNewProject } from "./new-project"

const REPOSITORY = fileURLToPath(new URL("..", import.meta.url))
const TEMPLATE = fileURLToPath(new URL("project", import.meta.url))
const PREVIEW_PAGE = join(REPOSITORY, "src/preview/page")
const SAMPLES = join(PREVIEW_PAGE, "samples")

const run = promisify(execFile)
const runInShell = promisify(exec)

/** A copy of `project`, which a test can change. It is a new project of Nova. */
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
  /**
   * Makes it a new project of this style: its CSS file, its settings, and the
   * packages of its fonts and icons, without those of any other. The component
   * files stay, because an install writes all of them.
   */
  startAs: (styleId: StyleId) => Promise<void>
  /** Makes the CSS file what it was in the new project. */
  resetCss: () => Promise<void>
  /**
   * Makes it use the icons of this library, as a new project of a style with those
   * does. It gets no packages for them.
   */
  chooseIcons: (library: IconLibraryId) => Promise<void>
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
  const cssFile = join(folder, "src/index.css")
  let newProject = await readNewProject("nova")
  await chooseIcons(folder, newProject.iconLibrary)
  await runNpm(folder, "ci")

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
    startAs: async (styleId) => {
      newProject = await readNewProject(styleId)
      await copyFile(newProject.cssFile, cssFile)
      await changeSettings(folder, { style: `base-${styleId}` })
      await chooseIcons(folder, newProject.iconLibrary)
      await replacePackages(folder, newProject.packages)
    },
    resetCss: () => copyFile(newProject.cssFile, cssFile),
    chooseIcons: (library) => chooseIcons(folder, library),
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

async function runNpm(folder: string, ...command: ReadonlyArray<string>) {
  await run("npm", [...command, "--no-audit", "--no-fund"], {
    cwd: folder,
    env: personsEnvironment(),
  })
}

/**
 * Gives it these packages for fonts and icons, and no others. With another one
 * left, a test could not notice that an install forgets to bring it.
 */
async function replacePackages(
  folder: string,
  packages: ReadonlyArray<string>
): Promise<void> {
  const file = await readFile(join(folder, "package.json"), "utf8")
  const { dependencies }: { dependencies: object } = JSON.parse(file)
  const present = Object.keys(dependencies).filter(isOfStyle)
  const missing = packages.filter((name) => !present.includes(name))
  const others = present.filter((name) => !packages.includes(name))
  // npm would do something else without names.
  if (missing.length > 0) await runNpm(folder, "install", ...missing)
  if (others.length > 0) await runNpm(folder, "uninstall", ...others)
}

/** Changes components.json, where shadcn's CLI looks. */
async function changeSettings(
  folder: string,
  changed: Readonly<Record<string, string>>
): Promise<void> {
  const file = join(folder, "components.json")
  const old: object = JSON.parse(await readFile(file, "utf8"))
  await writeFile(file, JSON.stringify({ ...old, ...changed }, null, 2))
}

/**
 * Tells shadcn's CLI which icons the project has, and writes those of the examples
 * into it as the CLI does: a person's own pages have the icons of the project too.
 */
async function chooseIcons(folder: string, iconLibrary: IconLibraryId) {
  await changeSettings(folder, { iconLibrary })

  const icons = await readFile(join(PREVIEW_PAGE, "icons.tsx"), "utf8")
  const asInShadcnsSources = icons.replace(
    "@/catalog/live-icons",
    "@/app/(create)/components/icon-placeholder"
  )
  await writeFile(
    join(folder, "src/icons.tsx"),
    await finishComponent(asInShadcnsSources, iconLibrary)
  )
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
        source.replaceAll("@/catalog/components/", "@/components/ui/")
      )
    })
  )
}
