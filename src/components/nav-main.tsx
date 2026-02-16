"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { NavSectionConfig } from "@/config/nav-config"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavMain({ sections }: { sections: NavSectionConfig[] }) {
  const pathname = usePathname()
  const { isMobile, setOpen } = useSidebar()

  const handleNavigate = () => {
    if (isMobile) setOpen(false)
  }

  return (
    <>
      {sections.map((section) => (
        <SidebarGroup key={section.title}>
          <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wide text-sidebar-foreground/80">
            {section.title}
          </SidebarGroupLabel>
          <SidebarGroupContent className="text-xs">
            <SidebarMenu>
              {section.items.map((item) => {
                const isActive =
                  pathname === item.url ||
                  (item.url !== "/dashboard" && pathname.startsWith(item.url + "/"))
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isActive}
                      size="sm"
                      className="h-8 text-xs"
                      onClick={handleNavigate}
                    >
                      <Link href={item.url} prefetch={false}>
                        <item.icon className="size-4 shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  )
}
