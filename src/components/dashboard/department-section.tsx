"use client"

import Link from "next/link"
import { Card } from "@/components/ui/card"
import { SectionCard } from "@/components/common/section-cards"

type DepartmentSectionProps = {
  title: string
  icon: React.ReactNode
  cards: SectionCard[]
  department: string
}

export function DepartmentSection({ title, icon, cards, department }: DepartmentSectionProps) {
  if (cards.length === 0) {
    return null // Don't show departments with no accessible cards
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="text-sm text-muted-foreground">({cards.length})</span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link key={card.key} href={card.href}>
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer h-full">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </div>
                {card.count !== undefined && (
                  <div className="text-2xl font-bold">
                    {card.count}
                  </div>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
