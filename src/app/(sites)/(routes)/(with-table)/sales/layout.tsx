import { SectionCards } from "@/components/common/section-cards"
import { SALES_CARDS } from "@/config/sales.config"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { auth } from "auth"

export default async function SalesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // ✅ Server Component - fetch session on server
  const session = await auth()
  
  // Filter cards based on user's access control
  const filteredCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )

  return (
    <div className="space-y-6">
      <SectionCards cards={filteredCards} />
      {children}
    </div>
  )
}
