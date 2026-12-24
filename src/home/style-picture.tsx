import { cn } from "cn"
import type { CSSProperties } from "react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { Input } from "@/catalog/2026-12/preview/input"
import type { CatalogStyle, RuleId } from "@/domain/catalog"

/**
 * A few of the catalog's components in a style, in light and dark. It is only a
 * picture: nothing in it can have the focus, and screen readers skip it.
 *
 * The theme is in variables on an element, and each component gets the classes of
 * its rules, as an install writes them. So nothing reaches the rest of the page.
 */
export function StylePicture({ style }: { readonly style: CatalogStyle }) {
  return (
    <div aria-hidden inert className="grid @lg:grid-cols-2">
      <Sample style={style} scheme="light" />
      <Sample style={style} scheme="dark" className="dark hidden @lg:grid" />
    </div>
  )
}

function Sample({
  style: { rules, tokens },
  scheme,
  className,
}: {
  readonly style: CatalogStyle
  readonly scheme: "light" | "dark"
  readonly className?: string
}) {
  const classes = (...ids: ReadonlyArray<RuleId>) =>
    cn(ids.map((id) => rules[id]))

  return (
    <div
      style={toVariables({ ...tokens.shared, ...tokens[scheme] })}
      className={cn(
        "grid place-items-center bg-background p-6 [font-family:var(--font-sans)] text-foreground",
        className
      )}
    >
      <div className="grid w-full max-w-72 gap-4">
        <Card className={classes("cn-card")}>
          <CardHeader className={classes("cn-card-header")}>
            <CardTitle
              className={cn(
                classes("cn-card-title"),
                // The title has a class for this page's own heading font too.
                "[font-family:var(--font-heading)]!"
              )}
            >
              Invite someone
            </CardTitle>
            <CardDescription className={classes("cn-card-description")}>
              They get a link by email.
            </CardDescription>
            <CardAction className={classes("cn-card-action")}>
              <Badge
                variant="secondary"
                className={classes("cn-badge", "cn-badge-variant-secondary")}
              >
                3 left
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className={classes("cn-card-content")}>
            <Input
              readOnly
              placeholder="name@example.com"
              className={classes("cn-input")}
            />
          </CardContent>
          <CardFooter
            className={cn(classes("cn-card-footer"), "justify-end gap-2")}
          >
            <Button
              variant="outline"
              className={classes(
                "cn-button",
                "cn-button-variant-outline",
                "cn-button-size-default"
              )}
            >
              Cancel
            </Button>
            <Button
              className={classes(
                "cn-button",
                "cn-button-variant-default",
                "cn-button-size-default"
              )}
            >
              Send
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

function toVariables(tokens: Readonly<Record<string, string>>): CSSProperties {
  return Object.fromEntries(
    Object.entries(tokens).map(([id, value]) => [`--${id}`, value])
  )
}
