import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { createStyleMap, transformStyle } from "shadcn/utils"
import { readCommittedUpstream } from "../scripts/catalog/committed-release"
import type { StyleId } from "@/domain/catalog"
import { loadUpstream } from "../scripts/catalog/upstream"
import type { TargetProject } from "./target-project"

/**
 * Installs shadcn's own components, as they are in a style: the sources from its
 * repository, with the classes that its own compiler gives them. None of our code
 * changes them, and the project keeps the theme that `shadcn init` gave it.
 */
export async function addShadcnComponents(
  project: TargetProject,
  styleId: StyleId
): Promise<void> {
  const { components, styles } = await loadUpstream(readCommittedUpstream, [
    styleId,
  ])
  const css = styles.get(styleId)
  if (!css) throw new Error(`shadcn has no style ${styleId}.`)
  const styleMap = createStyleMap(css)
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
