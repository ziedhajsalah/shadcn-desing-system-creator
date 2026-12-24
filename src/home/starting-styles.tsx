import { Link } from "@tanstack/react-router"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { buttonVariants } from "@/components/ui/button"
import type { Catalog, CatalogStyle } from "@/domain/catalog"
import { readFontChoice } from "@/domain/font-choice"
import { toPixels } from "@/domain/pixels"
import { cn } from "@/lib/utils"
import type { DesignRepository } from "@/storage/design-repository"
import { OpenFileButton } from "./open-file-button"
import { StylePicture } from "./style-picture"

interface StartingStylesProps {
  readonly catalog: Catalog
  readonly repository: DesignRepository
}

const NO_RULES = {}

/**
 * Every style of the catalog, each with a link that starts a design. And a button
 * to start with a design from a file.
 */
export function StartingStyles({ catalog, repository }: StartingStylesProps) {
  return (
    <section
      aria-labelledby="starting-styles"
      className="grid grid-cols-1 gap-3"
    >
      <div className="grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-1">
        <h2 id="starting-styles" className="self-center text-base font-medium">
          Start a new design
        </h2>
        <p className="col-span-2 col-start-1 row-start-2 text-pretty text-muted-foreground sm:col-span-1">
          It starts as one of shadcn’s own styles. You change what you want. Or
          open the design from a zip that you downloaded here.
        </p>
        <OpenFileButton
          repository={repository}
          className="col-start-2 row-start-1 sm:row-span-2"
        />
      </div>
      <noscript>
        <p className="rounded-lg border p-3">
          The editor needs JavaScript, which is turned off in this browser.
        </p>
      </noscript>
      {/* Without rules, because each picture gives them to its components. */}
      <CatalogComponents version={catalog.version} rules={NO_RULES}>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-4">
          {catalog.styles.map((style) => (
            <li key={style.id} className="@container">
              <StyleCard style={style} details={detailsOf(style, catalog)} />
            </li>
          ))}
        </ul>
      </CatalogComponents>
    </section>
  )
}

function StyleCard({
  style,
  details,
}: {
  readonly style: CatalogStyle
  readonly details: string
}) {
  return (
    <div className="relative grid h-full overflow-hidden rounded-xl border transition-colors hover:border-ring/40 @3xl:grid-cols-[minmax(0,1fr)_15rem]">
      <StylePicture style={style} />
      <div className="flex flex-wrap items-end justify-between gap-4 border-t p-4 @3xl:flex-col @3xl:items-start @3xl:justify-center @3xl:border-t-0 @3xl:border-l @3xl:p-8">
        <div className="grid gap-1">
          <h3 className="text-base font-medium">{style.label}</h3>
          <p className="text-muted-foreground">{details}</p>
        </div>
        <Link
          to="/editor"
          search={{ style: style.id }}
          className={cn(
            buttonVariants({ size: "lg" }),
            // The whole card is the link. Moving the button while it is pressed
            // would make the link as small as the button.
            "after:absolute after:inset-0 active:not-aria-[haspopup]:translate-none"
          )}
        >
          Start with {style.label}
        </Link>
      </div>
    </div>
  )
}

/** The facts that the picture does not say in words. */
function detailsOf({ tokens }: CatalogStyle, { fonts }: Catalog): string {
  const choice = readFontChoice(tokens.shared["font-sans"], fonts)
  const radius = toPixels(tokens.shared.radius)
  return [
    choice.kind === "catalog" && `${choice.font.label} font`,
    radius !== null && `${radius} px radius`,
  ]
    .filter(Boolean)
    .join(", ")
}
