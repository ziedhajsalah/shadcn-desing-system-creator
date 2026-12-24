// Each icon from its own file: the dev server would read all 1,500 otherwise.
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft"
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown"
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp"
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar"
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check"
import { DotsThreeOutlineIcon } from "@phosphor-icons/react/dist/csr/DotsThreeOutline"
import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/csr/DownloadSimple"
import { FeatherIcon } from "@phosphor-icons/react/dist/csr/Feather"
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear"
import { KeyIcon } from "@phosphor-icons/react/dist/csr/Key"
import { PackageIcon } from "@phosphor-icons/react/dist/csr/Package"
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus"
import { ShoppingBagIcon } from "@phosphor-icons/react/dist/csr/ShoppingBag"
import { SquaresFourIcon } from "@phosphor-icons/react/dist/csr/SquaresFour"
import { SunIcon } from "@phosphor-icons/react/dist/csr/Sun"
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users"
import { XIcon } from "@phosphor-icons/react/dist/csr/X"
import type { IconProps } from "./icon-props"

const ICONS = {
  ArrowLeftIcon,
  CaretDownIcon,
  CaretUpIcon,
  ChartBarIcon,
  CheckIcon,
  DotsThreeOutlineIcon,
  DownloadSimpleIcon,
  FeatherIcon,
  GearIcon,
  KeyIcon,
  PackageIcon,
  PlusIcon,
  ShoppingBagIcon,
  SquaresFourIcon,
  SunIcon,
  UsersIcon,
  XIcon,
}

export interface PhosphorName {
  readonly phosphor: keyof typeof ICONS
}

export function drawPhosphor({ phosphor }: PhosphorName, props: IconProps) {
  const Icon = ICONS[phosphor]
  return <Icon {...props} />
}
