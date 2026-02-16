import { MasterSectionCards } from "@/components/common/master-section-cards"
import { MASTERS_CARDS } from "@/config/masters.config"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { auth } from "auth"

export default async function MastersPage() {
  // ✅ Server Component - fetch session on server
  const session = await auth()
  
  // Filter cards based on user's access control
  const filteredCards = filterCardsByAccess(
    MASTERS_CARDS,
    "MASTER",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )

  return <MasterSectionCards cards={filteredCards} />
}
