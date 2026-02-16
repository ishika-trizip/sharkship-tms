export type MastersCardConfig = {
  key: string
  title: string
  href: string
  description: string
  /** Icon key for client-side lookup (e.g. "Users", "LayoutGrid") - plain string so Server can pass to Client */
  icon: string
  /** Tailwind background class for icon box (e.g. "bg-blue-500") */
  color: string
  accessKey?: string
}

export const MASTERS_CARDS: MastersCardConfig[] = [
  {
    key: "vendor",
    title: "Master Vendor",
    href: "/masters/vendor",
    description: "Manage vendor master data",
    icon: "Users",
    color: "bg-blue-500",
    accessKey: "VENDOR_MASTER",
  },
  {
    key: "client-group",
    title: "Client Group Master",
    href: "/masters/client-group",
    description: "Manage client groups",
    icon: "LayoutGrid",
    color: "bg-emerald-500",
    accessKey: "CLIENT_GROUP_MASTER",
  },
  {
    key: "client",
    title: "Client Master",
    href: "/masters/client",
    description: "Manage client master data",
    icon: "Target",
    color: "bg-cyan-500",
    accessKey: "CLIENT_MASTER",
  },
  {
    key: "client-origin",
    title: "Client Origin Master",
    href: "/masters/client-origin",
    description: "Manage client origins and branches",
    icon: "MapPin",
    color: "bg-violet-500",
    accessKey: "CLIENT_ORIGIN_MASTER",
  },
  {
    key: "vehicle-type",
    title: "Vehicle Master",
    href: "/masters/vehicle-type",
    description: "Define vehicle categories",
    icon: "Truck",
    color: "bg-slate-600",
    accessKey: "VEHICLE_MASTER",
  },
  {
    key: "rate",
    title: "Rate Master",
    href: "/masters/rate",
    description: "Define pricing rates",
    icon: "Settings",
    color: "bg-purple-500",
    accessKey: "RATE_MASTER",
  },
  {
    key: "product",
    title: "Product",
    href: "/masters/product",
    description: "Manage products",
    icon: "Package",
    color: "bg-orange-500",
    accessKey: "LOAD_UNLOAD_MASTER",
  },
]
