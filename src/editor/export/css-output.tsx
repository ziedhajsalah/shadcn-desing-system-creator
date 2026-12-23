import { fontImports, themeCss } from "@/domain/theme-css"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { changedComponents } from "@/domain/changed-components"
import { CopyField } from "./copy-field"
import { CssFile } from "./css-file"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { LeftOutChanges } from "./left-out-changes"
import { StartingFontsOption } from "./starting-fonts-option"

export const cssOutput: ExportOutput = {
  id: "css",
  label: "CSS",
  Panel: CssOutput,
}

/** The theme as CSS to paste, and what the project needs for its fonts. */
function CssOutput({
  showOutput,
  fonts: selection,
  onFontsChange,
}: OutputPanelProps) {
  const { catalog } = useDesignStore()
  const design = useDesign((current) => current)
  const { css, fonts } = themeCss(design, catalog, selection)
  const components = changedComponents(design, catalog)
  const fontWord = fonts.length === 1 ? "font" : "fonts"

  return (
    <div className="grid grid-cols-1 gap-5">
      {components.length > 0 ? (
        <LeftOutChanges
          title="Component changes are not included."
          changed={components}
          showOutput={showOutput}
        >
          The CSS is only the theme.
        </LeftOutChanges>
      ) : (
        <p>The CSS is only the theme. Component changes are not included.</p>
      )}

      <StartingFontsOption
        design={design}
        value={selection}
        onChange={onFontsChange}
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
            description={
              <>
                Paste this at the very top of <CssFile />
              </>
            }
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
            {fonts.length > 0 ? "the same file." : <CssFile />} If you have
            pasted an earlier version, replace it.
          </>
        }
        text={css}
        copyLabel="Copy CSS"
        keepLines
      />
    </div>
  )
}
