import { currentCatalog } from "@/catalog"
import { canUpgrade } from "@/domain/upgrade/upgrade-design"
import { useDesign } from "@/editor/state/editor-context"

/** Whether there is a newer version of shadcn's files that the design can have. */
export function useCanUpgrade(): boolean {
  return useDesign((design) => canUpgrade(design, currentCatalog))
}
