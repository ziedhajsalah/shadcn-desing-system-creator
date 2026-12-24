// Each icon from its own file: the dev server would read all 6,000 otherwise.
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon"
import ArrowLeft02Icon from "@hugeicons/core-free-icons/ArrowLeft02Icon"
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon"
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon"
import ChartColumnIcon from "@hugeicons/core-free-icons/ChartColumnIcon"
import DashboardSquare01Icon from "@hugeicons/core-free-icons/DashboardSquare01Icon"
import Download01Icon from "@hugeicons/core-free-icons/Download01Icon"
import FeatherIcon from "@hugeicons/core-free-icons/FeatherIcon"
import Key01Icon from "@hugeicons/core-free-icons/Key01Icon"
import MoreHorizontalCircle01Icon from "@hugeicons/core-free-icons/MoreHorizontalCircle01Icon"
import PackageIcon from "@hugeicons/core-free-icons/PackageIcon"
import PlusSignIcon from "@hugeicons/core-free-icons/PlusSignIcon"
import Settings01Icon from "@hugeicons/core-free-icons/Settings01Icon"
import ShoppingBag01Icon from "@hugeicons/core-free-icons/ShoppingBag01Icon"
import Sun03Icon from "@hugeicons/core-free-icons/Sun03Icon"
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon"
import UnfoldMoreIcon from "@hugeicons/core-free-icons/UnfoldMoreIcon"
import UserGroupIcon from "@hugeicons/core-free-icons/UserGroupIcon"
import { HugeiconsIcon } from "@hugeicons/react"
import type { IconProps } from "./icon-props"

const ICONS = {
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  ChartColumnIcon,
  DashboardSquare01Icon,
  Download01Icon,
  FeatherIcon,
  Key01Icon,
  MoreHorizontalCircle01Icon,
  PackageIcon,
  PlusSignIcon,
  Settings01Icon,
  ShoppingBag01Icon,
  Sun03Icon,
  Tick02Icon,
  UnfoldMoreIcon,
  UserGroupIcon,
}

export interface HugeiconsName {
  readonly hugeicons: keyof typeof ICONS
}

export function drawHugeicons({ hugeicons }: HugeiconsName, props: IconProps) {
  // shadcn's CLI writes this width for them, and none for the other libraries.
  return <HugeiconsIcon icon={ICONS[hugeicons]} strokeWidth={2} {...props} />
}
