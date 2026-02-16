"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronRight,
  LayoutGrid,
  MapPin,
  Package,
  Settings,
  Target,
  Truck,
  Users,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type MasterSectionCard = {
  key: string
  title: string
  href: string
  count?: number
  accessKey?: string
  description?: string
  /** Icon key (string) from config - resolved to component in this Client Component */
  icon?: string
  /** Tailwind background class for icon box (e.g. "bg-blue-500") */
  color?: string
}

const ICON_MAP = {
  Users,
  LayoutGrid,
  Target,
  MapPin,
  Truck,
  Settings,
  Package,
} as const

export function MasterSectionCards({ cards }: { cards: MasterSectionCard[] }) {
  const pathname = usePathname()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Masters Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage master data and system configuration
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => {
          const active = pathname === card.href
          const Icon =
            card.icon && card.icon in ICON_MAP
              ? ICON_MAP[card.icon as keyof typeof ICON_MAP]
              : null
          const iconColor = card.color ?? "bg-primary"

          return (
            <Link key={card.key} href={card.href}>
              <Card
                className={cn(
                  "flex flex-col p-5 cursor-pointer transition hover:shadow-md rounded-lg border bg-card text-card-foreground",
                  active && "border-primary bg-muted/50"
                )}
              >
                <div className="flex items-start gap-4">
                  {Icon && (
                    <div
                      className={cn(
                        "flex shrink-0 items-center justify-center rounded-lg p-3 text-white",
                        iconColor
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold leading-tight">
                      {card.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                      {card.description ?? "View details"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                  <span>Click to view details</span>
                  <span className="inline-flex items-center gap-0.5 font-medium text-foreground">
                    View
                    <ChevronRight className="size-4" />
                  </span>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
