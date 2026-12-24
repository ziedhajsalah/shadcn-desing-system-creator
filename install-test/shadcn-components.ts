import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { createStyleMap, transformStyle } from "shadcn/utils"
import { readCommittedUpstream } from "../scripts/catalog/committed-release"
import { loadUpstream } from "../scripts/catalog/upstream"
import type { TargetProject } from "./target-project"

/** The style of `project`. */
const PROJECT_STYLE = "nova"

/**
 * Installs shadcn's own components: the sources from its repository, with the
 * classes that its own compiler gives them. None of our code changes them, and the
 * project keeps the theme that `shadcn init` gave it.
 */
export async function addShadcnComponents(
  project: TargetProject
): Promise<void> {
  const { components, styles } = await loadUpstream(readCommittedUpstream, [
    PROJECT_STYLE,
  ])
  const styleMap = createStyleMap(styles.get(PROJECT_STYLE) ?? "")
  const files = await Promise.all(
    [...components].map(async ([id, source]) => ({
      path: `registry/ui/${id}.tsx`,
      type: "registry:ui",
      content: await transformStyle(source, { styleMap }),
    }))
  )
  const item = join(project.folder, "shadcn-components.json")
  await writeFile(
    item,
    JSON.stringify({ name: "shadcn-components", type: "registry:ui", files })
  )
  await project.resetCss()
  await project.add(item)
}
