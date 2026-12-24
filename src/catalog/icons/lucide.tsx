import {
  ArrowLeftIcon,
  ChartColumnIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DownloadIcon,
  EllipsisIcon,
  FeatherIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  ShoppingBagIcon,
  SunIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import type { IconProps } from "./icon-props"

const ICONS = {
  ArrowLeftIcon,
  ChartColumnIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DownloadIcon,
  EllipsisIcon,
  FeatherIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  ShoppingBagIcon,
  SunIcon,
  UsersIcon,
  XIcon,
}

export interface LucideName {
  readonly lucide: keyof typeof ICONS
}

export function drawLucide({ lucide }: LucideName, props: IconProps) {
  const Icon = ICONS[lucide]
  return <Icon {...props} />
}
