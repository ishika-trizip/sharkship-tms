"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"

export function AppHeader() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4">
      {/* Sidebar toggle */}
      <SidebarTrigger />

      {/* Optional: breadcrumb / title */}
      <div className="flex-1 text-sm text-muted-foreground">
        {/* You can plug breadcrumbs here later */}
      </div>

      {/* Right side: theme toggle at extreme right */}
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  )
}
