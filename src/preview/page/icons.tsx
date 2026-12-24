import type { ComponentProps } from "react"
import { IconPlaceholder } from "@/catalog/live-icons"

/*
 * The icons of our own pages, by what they mean there. They are written like those
 * in shadcn's sources, so that `install-test` can fill them in as shadcn's CLI does.
 * That adds imports such as `SunIcon`, so no name here ends like that.
 *
 * To add one, look for an icon with the same meaning in shadcn's own examples, and
 * add its names to `src/catalog/icons`.
 */

type IconProps = Omit<ComponentProps<"svg">, "strokeWidth">

export function AddSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="PlusIcon"
      hugeicons="PlusSignIcon"
      phosphor="PlusIcon"
      {...props}
    />
  )
}

export function BackSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="ArrowLeftIcon"
      hugeicons="ArrowLeft02Icon"
      phosphor="ArrowLeftIcon"
      {...props}
    />
  )
}

export function CustomersSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="UsersIcon"
      hugeicons="UserGroupIcon"
      phosphor="UsersIcon"
      {...props}
    />
  )
}

export function DownloadSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="DownloadIcon"
      hugeicons="Download01Icon"
      phosphor="DownloadSimpleIcon"
      {...props}
    />
  )
}

export function KeySymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="KeyRoundIcon"
      hugeicons="Key01Icon"
      phosphor="KeyIcon"
      {...props}
    />
  )
}

export function LogoSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="FeatherIcon"
      hugeicons="FeatherIcon"
      phosphor="FeatherIcon"
      {...props}
    />
  )
}

export function MoreSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="EllipsisIcon"
      hugeicons="MoreHorizontalCircle01Icon"
      phosphor="DotsThreeOutlineIcon"
      {...props}
    />
  )
}

export function OrdersSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="ShoppingBagIcon"
      hugeicons="ShoppingBag01Icon"
      phosphor="ShoppingBagIcon"
      {...props}
    />
  )
}

export function OverviewSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="LayoutDashboardIcon"
      hugeicons="DashboardSquare01Icon"
      phosphor="SquaresFourIcon"
      {...props}
    />
  )
}

export function ProductsSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="PackageIcon"
      hugeicons="PackageIcon"
      phosphor="PackageIcon"
      {...props}
    />
  )
}

export function RemoveSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="XIcon"
      hugeicons="Cancel01Icon"
      phosphor="XIcon"
      {...props}
    />
  )
}

export function ReportsSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="ChartColumnIcon"
      hugeicons="ChartColumnIcon"
      phosphor="ChartBarIcon"
      {...props}
    />
  )
}

export function SettingsSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="SettingsIcon"
      hugeicons="Settings01Icon"
      phosphor="GearIcon"
      {...props}
    />
  )
}

export function SunSymbol(props: IconProps) {
  return (
    <IconPlaceholder
      lucide="SunIcon"
      hugeicons="Sun03Icon"
      phosphor="SunIcon"
      {...props}
    />
  )
}
