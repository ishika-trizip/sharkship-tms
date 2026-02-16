"use client"

import * as React from "react"
import { ChevronsUpDown, UserRound } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function TeamSwitcher({
  isAdmin,
  role,
  departments,
}: {
  isAdmin?: boolean
  role?: string
  departments?: string[]
}) {
  const { isMobile } = useSidebar()
  const roleLabel = isAdmin ? "Admin" : (role || "User")
  const departmentLabel = (departments && departments.length > 0) ? departments[0] : "Department"

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-auto py-2"
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                <UserRound className="size-4" />
              </div>
              <div className="grid min-w-0 flex-1 gap-0.5 text-left text-xs leading-tight">
                <span className="truncate font-semibold text-sidebar-foreground">{departmentLabel}</span>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="shrink-0 text-sidebar-foreground/70">Role</span>
                  <span className="size-1.5 shrink-0 rounded-full bg-sidebar-primary" aria-hidden />
                  <span className="truncate font-medium text-sidebar-foreground">{roleLabel}</span>
                </div>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-70" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs">
              Departments
            </DropdownMenuLabel>
            {(departments ?? []).length > 0 ? (
              (departments ?? []).map((dept, index) => (
                <DropdownMenuItem key={dept} className="gap-2 p-2">
                  <div className="flex size-6 items-center justify-center rounded-md border bg-sidebar-accent text-sidebar-accent-foreground text-xs font-medium">
                    {index + 1}
                  </div>
                  {dept}
                  <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="px-2 py-3 text-xs text-muted-foreground">No departments</div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
