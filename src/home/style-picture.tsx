import { cn } from "cn"
import type { CSSProperties } from "react"
import { Badge } from "@/catalog/components/badge"
import { Button } from "@/catalog/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/components/card"
import { Input } from "@/catalog/components/input"
import type { CatalogStyle, RuleId } from "@/domain/catalog"

/**
 * A few of the catalog's components in a style. It is only a picture: nothing in
 * it can have the focus, and screen readers skip it.
 *
 * The theme is in variables on an element, and each component gets the classes of
 * its rules, as an install writes them. So nothing reaches the rest of the page.
 *
 * Every picture has the same height, whatever is in it. So the names below them
 * line up, and stay where they are when the fonts arrive. The components have
 * their real size if there is room for that, and are all smaller if not.
 */
export function StylePicture({
  style: { rules, tokens },
}: {
  readonly style: CatalogStyle
}) {
  const classes = (...ids: ReadonlyArray<RuleId>) =>
    cn(ids.map((id) => rules[id]))

  return (
    <div
      aria-hidden
      inert
      style={toVariables({ ...tokens.shared, ...tokens.light })}
      className="flex h-[calc(18.75rem*var(--picture-scale))] items-center justify-center overflow-hidden rounded-xl bg-muted/60 [font-family:var(--font-sans)] text-foreground transition-shadow [--picture-scale:0.5] group-hover:ring-1 group-hover:ring-foreground/20 min-[22.5rem]:[--picture-scale:0.55] min-[30rem]:[--picture-scale:0.75] sm:[--picture-scale:1] lg:[--picture-scale:0.8] xl:[--picture-scale:1]"
    >
      <div className="w-65 shrink-0 scale-(--picture-scale)">
        <Card className={classes("cn-card")}>
          <CardHeader className={classes("cn-card-header")}>
            <CardTitle
              className={cn(
                classes("cn-card-title"),
                // The title has a class for this page's own heading font too.
                "[font-family:var(--font-heading)]!"
              )}
            >
              Get updates
            </CardTitle>
            <CardDescription className={classes("cn-card-description")}>
              One email a month.
            </CardDescription>
            <CardAction className={classes("cn-card-action")}>
              <Badge
                variant="secondary"
                className={classes("cn-badge", "cn-badge-variant-secondary")}
              >
                Free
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
              Skip
            </Button>
            <Button
              className={classes(
                "cn-button",
                "cn-button-variant-default",
                "cn-button-size-default"
              )}
            >
              Join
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
