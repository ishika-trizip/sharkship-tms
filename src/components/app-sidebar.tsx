"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { NAV_SECTIONS, type NavSectionConfig } from "@/config/nav-config"
import { AccessControlMap } from "../../next-auth"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
}


export function AppSidebar({
  accessControlMap,
  role,
  user,
  isAdmin,
  departments,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  accessControlMap: AccessControlMap
  role?: string
  user?: { name: string; email: string }
  isAdmin?: boolean
  departments?: string[]
}) {
  const adminUser = isAdmin ?? role === "ADMIN"
  const accessMap = accessControlMap ?? {}
  const userInfo = user ?? data.user

  const filteredSections: NavSectionConfig[] = NAV_SECTIONS.map((section) => ({
    title: section.title,
    items: section.items.filter((item) => {
      if (adminUser) return true
      if (item.id === "DASHBOARD") return true
      const sectionPermissions = accessMap[item.id]
      return !!sectionPermissions && Object.keys(sectionPermissions).length > 0
    }),
  })).filter((s) => s.items.length > 0)

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          isAdmin={adminUser}
          role={role}
          departments={departments ?? []}
        />
      </SidebarHeader>

      <SidebarContent>
        <NavMain sections={filteredSections} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={userInfo} isAdmin={adminUser} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
