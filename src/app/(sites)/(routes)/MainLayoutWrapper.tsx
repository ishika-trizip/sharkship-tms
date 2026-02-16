"use client"

import { useEffect, useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import {
  SidebarProvider,
  SidebarInset,
} from "@/components/ui/sidebar"
import { AccessControlMap } from "../../../../next-auth"

export default function MainLayoutWrapper({
  children,
  role,
  accessControlMap,
  user,
  isAdmin,
  departments,
}: {
  children: React.ReactNode
  role?: string
  accessControlMap: AccessControlMap
  user: { name: string; email: string }
  isAdmin: boolean
  departments: string[]
}) {
  const [open, setOpen] = useState<boolean>(true)

  useEffect(() => {
    const stored = localStorage.getItem("sidebar-open")
    setOpen(stored !== "false")
  }, [])

  return (
    <SidebarProvider
      // defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(value) => {
        setOpen(value)
        localStorage.setItem("sidebar-open", String(value))
      }}
    >
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar
          accessControlMap={accessControlMap}
          role={role}
          user={user}
          isAdmin={isAdmin}
          departments={departments}
        />

        <SidebarInset className="flex flex-col flex-1 overflow-hidden">
          <AppHeader />
          <main className="flex-1 overflow-y-auto p-0 sm:p-6 scrollbar-hide">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
