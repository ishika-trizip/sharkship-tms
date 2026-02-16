import { redirect } from "next/navigation"
import { auth } from "auth"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { SALES_CARDS } from "@/config/sales.config"

export default async function SalesIndexPage() {
  const session = await auth()
  
  // Get accessible cards
  const accessibleCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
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
