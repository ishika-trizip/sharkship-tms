import { SectionCards } from "@/components/common/section-cards"
import { OPERATIONS_CARDS } from "@/config/operations-config"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { auth } from "auth"

export default async function OperationsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // ✅ Server Component - fetch session on server
  const session = await auth()
  
  // Filter cards based on user's access control
  const filteredCards = filterCardsByAccess(
    OPERATIONS_CARDS,
    "OPERATIONS",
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
