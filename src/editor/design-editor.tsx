import { useEffect, useState } from "react"
import { getCatalog } from "@/catalog"
import type { PreviewCompiler } from "@/preview/preview-compiler"
import type { DeclinedUpgrades } from "@/storage/declined-upgrades"
import type { DesignRepository } from "@/storage/design-repository"
import { Editor } from "./editor"
import { createAutosave } from "./saving/autosave"
import { CannotOpen } from "./saving/cannot-open"
import type { DesignStart } from "./saving/new-design"
import { openDesign } from "./saving/open-design"
import type { OpenedDesign } from "./saving/open-design"
import { saveWithPage } from "./saving/save-with-page"
import type { Saving } from "./saving/saving-context"
import { createDesignStore } from "./state/design-store"

interface DesignEditorProps {
  /** Give it to the component as its `key` too. */
  readonly designId: string
  /** For a design that is not stored yet. Only counts when this first renders. */
  readonly start: DesignStart | null
  readonly repository: DesignRepository
  readonly compiler: PreviewCompiler
  readonly declinedUpgrades: DeclinedUpgrades
}

/** Opens a design in the editor and saves it, or says why that cannot be. */
export function DesignEditor({
  designId,
  start: firstStart,
  repository,
  compiler,
  declinedUpgrades,
}: DesignEditorProps) {
  const [start] = useState(firstStart)
  const [opened, setOpened] = useState<Awaited<
    ReturnType<typeof openDesign>
  > | null>(null)

  useEffect(() => {
    let isCurrent = true
    void openDesign(repository, designId, start).then((result) => {
      if (isCurrent) setOpened(result)
    })
    return () => {
      isCurrent = false
    }
  }, [repository, designId, start])

  if (!opened) return null
  if (!opened.ok) {
    return (
      <CannotOpen
        designId={designId}
        repository={repository}
        error={opened.error}
      />
    )
  }
  return (
    <SavedEditor
      opened={opened.value}
      designId={designId}
      repository={repository}
      compiler={compiler}
      declinedUpgrades={declinedUpgrades}
    />
  )
}

interface SavedEditorProps extends Omit<DesignEditorProps, "start"> {
  readonly opened: OpenedDesign
}

function SavedEditor({
  opened,
  designId,
  repository,
  compiler,
  declinedUpgrades,
}: SavedEditorProps) {
  const [designStore] = useState(() =>
    createDesignStore(opened.design, getCatalog)
  )
  const [saving] = useState<Saving>(() => ({
    designId,
    repository,
    autosave: createAutosave({
      repository,
      id: designId,
      designStore,
      revision: opened.revision,
      problem: opened.problem,
    }),
  }))
  useEffect(() => saveWithPage(saving.autosave, window), [saving])

  return (
    <Editor
      designStore={designStore}
      saving={saving}
      compiler={compiler}
      nameInLink={opened.nameInLink}
      declinedUpgrades={declinedUpgrades}
    />
  )
}
