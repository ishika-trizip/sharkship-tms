import { auth } from "auth"
import { DepartmentSection } from "@/components/dashboard/department-section"
import { filterCardsByAccess } from "@/lib/access-control-utils"
import { SALES_CARDS } from "@/config/sales.config"
import { TRAFFIC_CARDS } from "@/config/traffic.config"
import { OPERATIONS_CARDS } from "@/config/operations-config"
import { FINANCE_CARDS } from "@/config/finance-config"
import { MASTERS_CARDS } from "@/config/masters.config"
import { SUPPORT_CARDS } from "@/config/support.config"

export default async function DashboardPage() {
  const session = await auth()
  const acm = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  // Filter cards for each department
  const salesCards = filterCardsByAccess(SALES_CARDS, "SALES", acm, isAdmin)
  const trafficCards = filterCardsByAccess(TRAFFIC_CARDS, "TRAFFIC", acm, isAdmin)
  const operationsCards = filterCardsByAccess(OPERATIONS_CARDS, "OPERATIONS", acm, isAdmin)
  const financeCards = filterCardsByAccess(FINANCE_CARDS, "FINANCE", acm, isAdmin)
  const mastersCards = filterCardsByAccess(MASTERS_CARDS, "MASTER", acm, isAdmin)
  const supportCards = filterCardsByAccess(SUPPORT_CARDS, "SUPPORT", acm, isAdmin)

  // Count total accessible cards
  const totalCards = salesCards.length + trafficCards.length + operationsCards.length + financeCards.length + mastersCards.length + supportCards.length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {session?.user?.name || session?.user?.email}
        </p>
        <div className="flex gap-2 mt-2">
          {isAdmin && (
            <span className="inline-flex items-center px-2 py-1 rounded-md bg-yellow-500 text-white text-xs font-medium">
              👑 Admin
            </span>
          )}
          <span className="inline-flex items-center px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
            {totalCards} Modules Accessible
          </span>
        </div>
      </div>

      {/* Sales Department */}
      <DepartmentSection
        title="Sales"
        department="SALES"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        }
        cards={salesCards}
      />

      {/* Traffic Department */}
      <DepartmentSection
        title="Traffic"
        department="TRAFFIC"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        }
        cards={trafficCards}
      />

      {/* Operations Department */}
      <DepartmentSection
        title="Operations"
        department="OPERATIONS"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
        cards={operationsCards}
      />

      {/* Finance Department */}
      <DepartmentSection
        title="Finance"
        department="FINANCE"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        cards={financeCards}
      />

      {/* Masters Department */}
      <DepartmentSection
        title="Masters"
        department="MASTER"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        }
        cards={mastersCards}
      />

      {/* Support Department */}
      <DepartmentSection
        title="Support"
        department="SUPPORT"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        }
        cards={supportCards}
      />

      {/* Empty State */}
      {totalCards === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No modules accessible</p>
          <p className="text-sm text-muted-foreground mt-1">
            Contact your administrator for access
          </p>
        </div>
      )}
    </div>
  )
}
