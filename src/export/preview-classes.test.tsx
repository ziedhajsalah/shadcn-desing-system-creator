import { cloneElement } from "react"
import type { ComponentType, ReactElement, ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { catalogs, currentCatalog } from "@/catalog"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { iconSets } from "@/catalog/icons"
import { getComponentSources } from "@/catalog/sources.server"
import { createTestCatalog } from "@/catalog/test-version/create-test-catalog"
import type {
  CatalogComponent,
  CatalogStyle,
  IconLibraryId,
} from "@/domain/catalog"
import { installComponents } from "./test-install.server"
import type { ComponentFile } from "./test-install.server"

/*
 * The preview gives its components the classes of the rules and the icons while it
 * runs. An install writes them into the files. The HTML has to be the same either
 * way. Then it also looks the same, with the CSS of the same Tailwind:
 * `install-test` checks that in a real browser.
 */

type Rules = CatalogStyle["rules"]

// Stands in for the parts of Base UI, which show a popup only in a browser. Each
// is a plain element here, with the classes and the content that it is given.
const { Part, parts } = vi.hoisted(() => {
  const BasePart = ({
    render,
    className,
    children,
  }: {
    readonly render?: ReactElement<{ children?: ReactNode }>
    readonly className?: string
    readonly children?: ReactNode
  }) =>
    render ? (
      cloneElement(render, {}, children)
    ) : (
      <div className={className}>{children}</div>
    )
  return { Part: BasePart, parts: new Proxy({}, { get: () => BasePart }) }
})
vi.mock("@base-ui/react/button", () => ({ Button: Part }))
vi.mock("@base-ui/react/checkbox", () => ({ Checkbox: parts }))
vi.mock("@base-ui/react/dialog", () => ({ Dialog: parts }))
vi.mock("@base-ui/react/input", () => ({ Input: Part }))
vi.mock("@base-ui/react/select", () => ({ Select: parts }))
vi.mock("@base-ui/react/tabs", () => ({ Tabs: parts }))

/**
 * Each of these meets a class that a component has in its own source, or another
 * one of these.
 */
const CONFLICTS = [
  ...["justify-start", "whitespace-normal", "transition-colors", "block"],
  ...["focus-visible:outline-solid", "disabled:pointer-events-auto"],
  ...["overflow-x-visible", "overflow-visible", "line-clamp-2"],
  ...["w-10", "size-9", "[height:40px]", "static", "top-3", "inset-1"],
  ...["font-mono", "font-heading", "[&_svg]:shrink", "px-4", "pl-1", "px-2"],
]

type Edit = (old: string, index: number) => ReadonlyArray<string>

const designs: ReadonlyArray<readonly [name: string, edit: Edit]> = [
  ["no changes", (old) => [old]],
  ["conflicts at the end of each rule", (old) => [old, ...CONFLICTS]],
  ["conflicts at the start of each rule", (old) => [...CONFLICTS, old]],
  [
    "another conflict in each rule",
    (old, index) => [old, CONFLICTS[index % CONFLICTS.length] ?? ""],
  ],
  ["rules without classes", () => []],
]

/** With the test version, which has a component of its own. */
const versions = [...catalogs, createTestCatalog(currentCatalog)]

const cases = versions.flatMap(({ version, components, styles }) =>
  styles.flatMap(({ label, rules, iconLibrary }) =>
    designs.map(([name, edit]) => ({
      name: `${label} with ${name}`,
      version,
      components,
      style: { rules: editRules(rules, edit), iconLibrary },
    }))
  )
)

const previews = import.meta.glob<ComponentFile>("../catalog/components/*.ts", {
  eager: true,
})

describe.each(cases)("$name in $version", async (oneCase) => {
  const { version, components, style } = oneCase
  const installed = await installComponents(
    getComponentSources(version) ?? new Map(),
    style
  )

  it.each(components)(
    "$label has the same HTML in the preview as after an install",
    (component) => {
      const inPreview = renderAll(
        previews[`../catalog/components/${component.id}.ts`],
        component,
        { version, ...style }
      )
      const afterInstall = renderAll(installed.get(component.id), component, {
        version,
        rules: {},
      })

      expect(Object.keys(afterInstall).length).toBeGreaterThan(0)
      expect(withoutNames(inPreview)).toEqual(afterInstall)
      // The preview needs them to tell which rules an element has.
      expect(findNames(inPreview)).toEqual(
        expect.arrayContaining(component.parts.map(({ ruleId }) => ruleId))
      )
      expect(findNames(afterInstall)).toEqual([])
    }
  )
})

function editRules(rules: Rules, edit: Edit): Rules {
  return Object.fromEntries(
    Object.entries(rules).map(([id, old], index) => [
      id,
      edit(old, index).join(" "),
    ])
  )
}

type Html = Readonly<Record<string, string>>

interface Around {
  readonly version: string
  readonly rules: Rules
  /** Only for the preview. An installed file has its icons. */
  readonly iconLibrary?: IconLibraryId
}

/** The HTML of everything that a component's file exports, in every variant. */
function renderAll(
  file: ComponentFile | undefined,
  component: CatalogComponent,
  { version, rules, iconLibrary }: Around
): Html {
  const variants = listOptions(component, "variant")
  const sizes = listOptions(component, "size")
  const examples = variants.flatMap((variant) =>
    sizes.flatMap((size) => [
      { variant, size },
      { variant, size, className: "justify-end line-clamp-3 w-20 pr-3" },
    ])
  )
  return Object.fromEntries(
    Object.entries(file ?? {}).flatMap(([name, exported]) => {
      const Component = toComponent(name, exported)
      return examples.map((props) => [
        `${name} ${JSON.stringify(props)}`,
        renderToStaticMarkup(
          <CatalogComponents
            version={version}
            rules={rules}
            icons={iconLibrary && iconSets[iconLibrary]}
          >
            <Component {...props} />
          </CatalogComponents>
        ),
      ])
    })
  )
}

/** The names of the variants or sizes, and `undefined` for the default. */
function listOptions(
  { parts: ownParts }: CatalogComponent,
  kind: "variant" | "size"
): Array<string | undefined> {
  const names = ownParts
    .filter((part) => part.kind === kind)
    .map(({ ruleId }) => ruleId.replace(new RegExp(`^.*?-${kind}-`), ""))
  return [undefined, ...names]
}

/** A file also exports functions such as `buttonVariants`, for other elements. */
function toComponent(name: string, exported: unknown): ComponentType<object> {
  if (!name.endsWith("Variants")) return exported as ComponentType<object>
  const getClasses = exported as (props: object) => string
  return (props) => <a className={getClasses(props)} />
}

function withoutNames(html: Html): Html {
  return Object.fromEntries(
    Object.entries(html).map(([key, text]) => [
      key,
      text.replaceAll(/class="([^"]*)"/g, (_, classes: string) => {
        const names = classes.split(" ").filter((name) => !isRuleName(name))
        return `class="${names.join(" ")}"`
      }),
    ])
  )
}

function findNames(html: Html): Array<string> {
  return Object.values(html)
    .flatMap((text) => text.split(/[" ]/))
    .filter(isRuleName)
}

function isRuleName(className: string): boolean {
  return className.startsWith("cn-")
}
