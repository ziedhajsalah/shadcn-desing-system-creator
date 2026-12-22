import { PlusIcon } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/catalog/2026-12/preview/button"

type ButtonProps = ComponentProps<typeof Button>

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const satisfies ReadonlyArray<ButtonProps["variant"]>

const SIZES = [
  "xs",
  "sm",
  "default",
  "lg",
  "icon-xs",
  "icon-sm",
  "icon",
  "icon-lg",
] as const satisfies ReadonlyArray<ButtonProps["size"]>

/**
 * Button in every variant and size. Tests find one by the cell around it, such
 * as `[data-sample="button/outline/lg"]`. The name is not on the button itself,
 * because a class could react to it.
 */
export function ButtonSample() {
  return (
    <table>
      <caption className="pb-4 text-left font-medium">Button</caption>
      <thead>
        <tr>
          <td />
          {SIZES.map((size) => (
            <th
              key={size}
              scope="col"
              className="px-2 pb-2 text-left text-xs font-normal text-muted-foreground"
            >
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {VARIANTS.map((variant) => (
          <tr key={variant}>
            <th
              scope="row"
              className="pr-4 text-left text-xs font-normal text-muted-foreground"
            >
              {variant}
            </th>
            {SIZES.map((size) => (
              <td
                key={size}
                data-sample={`button/${variant}/${size}`}
                className="p-2"
              >
                {size.startsWith("icon") ? (
                  <Button variant={variant} size={size} aria-label="Add">
                    <PlusIcon />
                  </Button>
                ) : (
                  <Button variant={variant} size={size}>
                    Button
                  </Button>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
