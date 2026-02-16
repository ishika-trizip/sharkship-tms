import { redirect } from "next/navigation"
import { auth } from "auth"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { OPERATIONS_CARDS } from "@/config/operations-config"

export default async function OperationsIndexPage() {
  const session = await auth()
  
  // Get accessible cards
  const accessibleCards = filterCardsByAccess(
    OPERATIONS_CARDS,
    "OPERATIONS",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )
  
  // Redirect to first accessible page
  if (accessibleCards.length > 0) {
    redirect(accessibleCards[0].href)
  }
  
  // If no access, redirect to 403
  redirect("/403")
}
