// The badge as shadcn could have had it before: with another tag, with the
// variant "plain", and without "ghost". The file that an install gets is made from
// this one.
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "@/catalog/live-rules"
import { cn } from "cn"

// Without the mark, a production build would keep this file.
const badgeVariants = /* @__PURE__ */ cva(
  "cn-badge group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "cn-badge-variant-default",
        secondary: "cn-badge-variant-secondary",
        destructive: "cn-badge-variant-destructive",
        outline: "cn-badge-variant-outline",
        plain: "cn-badge-variant-plain",
        link: "cn-badge-variant-link",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"strong"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "strong",
    props: mergeProps<"strong">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
