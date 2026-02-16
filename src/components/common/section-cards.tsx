"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Card } from "@/components/ui/card"

export type SectionCard = {
  key: string
  title: string
  href: string
  count?: number
  accessKey?: string // Maps to accessControlMap page key
}

export function SectionCards({
  cards,
}: {
  cards: SectionCard[]
}) {
  const pathname = usePathname()

  return (
    <div className="relative">
      <div
        className="
          card-scroll
          grid
          grid-flow-col
          auto-cols-[minmax(260px,1fr)]
          gap-4
          overflow-x-auto
          pb-2
        "
      >
        {cards.map((card) => {
          const active = pathname === card.href

          return (
            <Link key={card.key} href={card.href}>
              <Card
                className={`
                  h-full
                  p-6
                  cursor-pointer
                  transition
                  ${active ? "border-primary bg-muted" : ""}
                `}
              >
                <div className="text-sm">{card.title}</div>
                <div className="text-3xl font-bold">
                  {card.count ?? "—"}
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

