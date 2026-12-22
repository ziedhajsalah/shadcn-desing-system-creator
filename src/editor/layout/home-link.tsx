import { Link } from "@tanstack/react-router"
import { HouseIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/** `LeaveDialog` saves the design first, and asks if that fails. */
export function HomeLink() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            to="/"
            aria-label="Home"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          />
        }
      >
        <HouseIcon />
      </TooltipTrigger>
      <TooltipContent>Home</TooltipContent>
    </Tooltip>
  )
}
