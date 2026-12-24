import { CatalogComponents } from "@/catalog/components/catalog-components"
import type { Catalog } from "@/domain/catalog"
import { ArrivalHeading } from "@/lib/arrival-heading"
import { STARTING_STYLES_ID } from "@/lib/choose-style-link"
import type { DesignRepository } from "@/storage/design-repository"
import { OpenFileButton } from "./open-file-button"
import { StyleCard } from "./style-card"

interface StartingStylesProps {
  readonly catalog: Catalog
  readonly repository: DesignRepository
  /** Whether someone comes here to choose a style, and not just to the page. */
  readonly isArrival: boolean
}

const NO_RULES = {}

/**
 * Every style of the catalog, each with a link that starts a design. And a button
 * to start with a design from a file.
 */
export function StartingStyles({
  catalog,
  repository,
  isArrival,
}: StartingStylesProps) {
  return (
    <section
      aria-labelledby={STARTING_STYLES_ID}
      className="grid grid-cols-1 gap-5"
    >
      <div className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-1">
        <ArrivalHeading
          level={2}
          id={STARTING_STYLES_ID}
          isArrival={isArrival}
          className="w-fit scroll-mt-6 self-center text-base font-medium"
        >
          Start a new design
        </ArrivalHeading>
        <p className="col-span-2 col-start-1 row-start-2 max-w-2xl text-pretty text-muted-foreground sm:col-span-1">
          Choose one of shadcn’s own styles, and change what you want. You can
          try a few: a design is only saved once you change it. Or open the
          design from a zip that you downloaded here.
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
        {/* Safari only reads a list without bullets as one if it has the role. */}
        <ul
          role="list"
          className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4"
        >
          {catalog.styles.map((style) => (
            <li key={style.id}>
              <StyleCard style={style} catalog={catalog} />
            </li>
          ))}
        </ul>
      </CatalogComponents>
    </section>
  )
}
