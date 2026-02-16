import { redirect } from "next/navigation"
import { auth } from "auth"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { FINANCE_CARDS } from "@/config/finance-config"

export default async function FinanceIndexPage() {
  const session = await auth()
  
  // Get accessible cards
  const accessibleCards = filterCardsByAccess(
    FINANCE_CARDS,
    "FINANCE",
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
