import type { ReactNode } from "react"
import { packDesign } from "@/domain/link/pack-design"
import { useDesign } from "@/editor/state/editor-context"
import type { OutputPanelProps } from "./export-output"
import { LeftOutNotice } from "./left-out-notice"
import { listNames } from "@/lib/list-names"

interface LeftOutChangesProps extends Pick<OutputPanelProps, "showOutput"> {
  /** Such as "Component changes are not included." */
  readonly title: string
  /** What the output has, as a sentence. */
  readonly children: ReactNode
  /** What the design changes besides that. */
  readonly changed: ReadonlyArray<string>
}

/** The notice of an output with only a part of the design: where all of it is. */
export function LeftOutChanges({
  title,
  children,
  changed,
  showOutput,
}: LeftOutChangesProps) {
  // A large design has no command, only the zip.
  const hasCommand = useDesign((design) => {
    const packed = packDesign(design)
    return packed.ok && packed.value.fitsInstallCommand
  })

  return (
    <LeftOutNotice
      title={title}
      action={hasCommand ? "Show the install command" : "Show the zip"}
      onAction={() => showOutput(hasCommand ? "install" : "zip")}
    >
      {children} This design also changes {listNames(changed)}.{" "}
      {hasCommand
        ? "The install command and the zip include that."
        : "The zip includes that."}
    </LeftOutNotice>
  )
}
