import { NavItem } from "@/constants"
import type { LucideIcon } from "lucide-react"
import { Home, TrendingUp, Truck, Package, IndianRupee, LayoutGrid } from "lucide-react"

export type NavItemConfig = {
  id: string
  title: string
  url: string
  icon: LucideIcon
}

export type NavSectionConfig = {
  title: string
  items: NavItemConfig[]
}

/** Application: Dashboard */
const APPLICATION_ITEMS: NavItemConfig[] = [
  { id: NavItem.DASHBOARD, title: "Dashboard", url: "/dashboard", icon: Home },
]

/** Services: Sales, Traffic, Operations, Finance */
const SERVICES_ITEMS: NavItemConfig[] = [
  { id: NavItem.SALES, title: "Sales Dashboard", url: "/sales", icon: TrendingUp },
  { id: NavItem.TRAFFIC, title: "Traffic Dashboard", url: "/traffic", icon: Truck },
  { id: NavItem.OPERATIONS, title: "Operations Dashboard", url: "/operations", icon: Package },
  { id: NavItem.FINANCE, title: "Finance Dashboard", url: "/finance", icon: IndianRupee },
]

/** Masters */
const MASTERS_ITEMS: NavItemConfig[] = [
  { id: NavItem.MASTER, title: "All Masters", url: "/masters", icon: LayoutGrid },
]

export const NAV_SECTIONS: NavSectionConfig[] = [
  { title: "Application", items: APPLICATION_ITEMS },
  { title: "Services", items: SERVICES_ITEMS },
  { title: "Masters", items: MASTERS_ITEMS },
]

/** Flat list for permission filtering (backward compat) */
export const NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items)
