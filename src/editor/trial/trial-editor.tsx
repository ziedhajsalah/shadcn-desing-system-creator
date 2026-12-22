import { useMemo, useState } from "react"
import { currentCatalog } from "@/catalog"
import { Button } from "@/components/ui/button"
import type { CatalogPart } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { dropUnchanged } from "@/domain/drop-unchanged"
import { resolveDesign } from "@/domain/resolve-design"
import { PreviewFrame } from "@/editor/preview-frame"
import { useComponentCss } from "@/editor/use-component-css"
import type { PreviewCompiler } from "@/preview/preview-compiler"
import type { ColorScheme } from "@/preview/protocol"
import { InstallPanel } from "./install-panel"
import { RuleControl } from "./rule-control"
import { startingDesign, uneditedDesign } from "./starting-design"
import { PrimaryColorControl, RadiusControl } from "./theme-controls"

const COLOR_SCHEMES: ReadonlyArray<ColorScheme> = ["light", "dark"]

/**
 * TEMPORARY. A plain page to try the preview and the install command before the
 * real editor exists. The whole `trial` folder goes away then.
 */
export function TrialEditor({
  compiler,
}: {
  readonly compiler: PreviewCompiler
}) {
  const [design, setDesign] = useState(startingDesign)
  const [colorScheme, setColorScheme] = useState<ColorScheme>("light")
  const resolved = useMemo(
    () => resolveDesign(design, currentCatalog),
    [design]
  )
  const { tokens, rules } = resolved
  const { css, problem } = useComponentCss(compiler, resolved)

  function edit(change: Partial<Pick<DesignSystem, "tokens" | "rules">>) {
    setDesign(dropUnchanged({ ...design, ...change }, currentCatalog))
  }

  return (
    <main className="flex h-dvh flex-col text-sm md:flex-row">
      <div className="grid shrink-0 grid-cols-1 content-start gap-6 overflow-y-auto border-r p-6 md:w-96">
        <header className="grid gap-1">
          <h1 className="text-lg font-medium">Editor</h1>
          <p className="text-muted-foreground">
            A temporary page to try the preview. The real editor will replace
            it.
          </p>
        </header>

        <fieldset className="flex gap-4">
          <legend className="float-left mr-4">Show preview in</legend>
          {COLOR_SCHEMES.map((scheme) => (
            <label key={scheme} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="color-scheme"
                checked={scheme === colorScheme}
                onChange={() => setColorScheme(scheme)}
              />
              {scheme === "light" ? "Light" : "Dark"}
            </label>
          ))}
        </fieldset>

        <div className="grid gap-3">
          <PrimaryColorControl
            scheme={colorScheme}
            value={tokens[colorScheme].primary}
            onChange={(primary) => {
              const values = { ...design.tokens[colorScheme], primary }
              edit({ tokens: { ...design.tokens, [colorScheme]: values } })
            }}
          />
          <RadiusControl
            value={tokens.shared.radius}
            onChange={(radius) => {
              const shared = { ...design.tokens.shared, radius }
              edit({ tokens: { ...design.tokens, shared } })
            }}
          />
        </div>

        <RuleControl
          parts={BUTTON_PARTS}
          rules={rules}
          problem={problem}
          onChange={(ruleId, classes) =>
            edit({ rules: { ...design.rules, [ruleId]: classes } })
          }
        />

        <Button
          variant="outline"
          className="justify-self-start"
          onClick={() => setDesign(uneditedDesign())}
        >
          Reset all changes
        </Button>

        <InstallPanel design={design} hasProblem={problem !== null} />
      </div>

      <div className="min-h-96 flex-1">
        <PreviewFrame
          tokens={tokens}
          componentCss={css}
          colorScheme={colorScheme}
          view="component"
        />
      </div>
    </main>
  )
}

const BUTTON_PARTS = buttonParts()

function buttonParts(): readonly [CatalogPart, ...Array<CatalogPart>] {
  const button = currentCatalog.components.find(({ id }) => id === "button")
  const [first, ...others] = button?.parts ?? []
  if (!first) throw new Error("The catalog has no Button.")
  return [first, ...others]
}
