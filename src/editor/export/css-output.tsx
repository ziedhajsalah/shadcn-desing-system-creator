import { useState } from "react"
import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { hasRuleEdits } from "@/domain/edit-design"
import { fontImports, themeCss } from "@/domain/theme-css"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { CopyField } from "./copy-field"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { LeftOutNotice } from "./left-out-notice"
import { listNames } from "./list-names"
import { StartingFontsOption } from "./starting-fonts-option"

export const cssOutput: ExportOutput = {
  id: "css",
  label: "CSS",
  Panel: CssOutput,
}

/** The theme as CSS to paste, and what the project needs for its fonts. */
function CssOutput({ showOutput }: OutputPanelProps) {
  const { catalog } = useDesignStore()
  const design = useDesign((current) => current)
  const [hasAllFonts, setHasAllFonts] = useState(false)
  const { css, fonts } = themeCss(
    design,
    catalog,
    hasAllFonts ? "all" : "changed"
  )
  const components = changedComponents(design, catalog)

  const cssFile = (
    <>
      your CSS file: <code>src/index.css</code> with Vite,{" "}
      <code>app/globals.css</code> with Next.js.
    </>
  )
  const fontWord = fonts.length === 1 ? "font" : "fonts"

  return (
    <div className="grid grid-cols-1 gap-5">
      {components.length > 0 ? (
        <LeftOutNotice
          title="Component changes are not included."
          action="Show the install command"
          onAction={() => showOutput("install")}
        >
          The CSS is only the theme. This design also changes{" "}
          {listNames(components)}. The install command includes that.
        </LeftOutNotice>
      ) : (
        <p>The CSS is only the theme. Component changes are not included.</p>
      )}

      <StartingFontsOption
        design={design}
        checked={hasAllFonts}
        onChange={setHasAllFonts}
      />

      {fonts.length > 0 && (
        <>
          <CopyField
            label={`1. Install the ${fontWord}`}
            description="Run this in the folder of your project."
            text={`npm install ${fonts.map((font) => font.packageName).join(" ")}`}
            copyLabel="Copy command"
          />
          <CopyField
            label={`2. Load the ${fontWord}`}
            description={<>Paste this at the very top of {cssFile}</>}
            text={fontImports(fonts)}
            copyLabel={fonts.length === 1 ? "Copy import" : "Copy imports"}
            keepLines
          />
        </>
      )}
      <CopyField
        label={fonts.length > 0 ? "3. Add the theme" : "Add the theme"}
        description={
          <>
            Paste this at the end of{" "}
            {fonts.length > 0 ? "the same file." : cssFile} If you have pasted
            an earlier version, replace it.
          </>
        }
        text={css}
        copyLabel="Copy CSS"
        keepLines
      />
    </div>
  )
}

/** The names of the components that the design changes. */
function changedComponents(
  design: DesignSystem,
  { components }: Catalog
): Array<string> {
  return components
    .filter(({ parts }) =>
      hasRuleEdits(
        design,
        parts.map(({ ruleId }) => ruleId)
      )
    )
    .map(({ label }) => label)
}
