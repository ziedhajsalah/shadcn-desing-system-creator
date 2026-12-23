import { cn } from "cn"
import { ArrowLeftIcon } from "lucide-react"
import { buttonVariants } from "@/catalog/2026-12/preview/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/catalog/2026-12/preview/tabs"
import { CloseShopCard } from "./close-shop-card"
import { EmailsCard } from "./emails-card"
import { ShopCard } from "./shop-card"
import { TeamCard } from "./team-card"

/** An example page: the settings of an online shop. */
export function SettingsPage() {
  return (
    <main className="mx-auto grid max-w-[56rem] gap-6 p-6">
      <header className="grid justify-items-start gap-1">
        <a
          href="#"
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "-ml-2.5"
          )}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Overview
        </a>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Changes apply to your shop at once, and to emails within an hour.
        </p>
      </header>

      <Tabs defaultValue="general">
        <TabsList variant="line" aria-label="Settings">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="billing" disabled>
            Billing
          </TabsTrigger>
        </TabsList>
        {/* Kept in the page, because their fields would lose typed text. */}
        <TabsContent value="general" keepMounted className="pt-4">
          <div className="grid gap-6">
            <ShopCard />
            <EmailsCard />
            <CloseShopCard />
          </div>
        </TabsContent>
        <TabsContent value="team" keepMounted className="pt-4">
          <TeamCard />
        </TabsContent>
      </Tabs>
    </main>
  )
}
