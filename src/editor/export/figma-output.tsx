import { SHADOW_TOKEN_IDS } from "@/domain/catalog"
import { findOutsideSrgb } from "@/domain/color/find-outside-srgb"
import { hasTokenEdits } from "@/domain/edit-design"
import { figmaTokens } from "@/domain/figma-tokens"
import { resolveDesign } from "@/domain/resolve-design"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { changedComponents } from "@/domain/changed-components"
import { DownloadButton } from "./download-button"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { FigmaNotes } from "./figma-notes"
import { LeftOutChanges } from "./left-out-changes"
import { Step } from "./step"

export const figmaOutput: ExportOutput = {
  id: "figma",
  label: "Figma",
  Panel: FigmaOutput,
}

/** The theme as files that Figma imports, and how to do that. */
function FigmaOutput({ showOutput }: OutputPanelProps) {
  const { catalog } = useDesignStore()
  const design = useDesign((current) => current)
  const { files, leftOut } = figmaTokens(design, catalog)
  const changed = changedComponents(design, catalog)
  if (hasTokenEdits(design, SHADOW_TOKEN_IDS)) changed.push("the shadows")

  return (
    <div className="grid grid-cols-1 gap-5">
      {changed.length > 0 ? (
        <LeftOutChanges
          title="Components, their states and shadows are not included."
          changed={changed}
          showOutput={showOutput}
        >
          The files have your colours, radius, spacing and fonts.
        </LeftOutChanges>
      ) : (
        <p>
          The files have your colours, radius, spacing and fonts. Components,
          their states such as hover and focus, and shadows are not included.
        </p>
      )}

      <section className="grid gap-2.5">
        <h3 className="leading-none font-medium">1. Download both files</h3>
        <div className="flex flex-wrap gap-2">
          {files.map(({ name, content }) => (
            <DownloadButton
              key={name}
              name={name}
              content={content}
              mediaType="application/json"
            />
          ))}
        </div>
      </section>
      <Step title="2. Import them into Figma">
        Open the Variables view, create a collection, and drag both files into
        it at the same time. They become its modes Light and Dark.
      </Step>

      <FigmaNotes
        leftOut={leftOut}
        outsideSrgb={findOutsideSrgb(resolveDesign(design, catalog).tokens)}
      />
    </div>
  )
}
