import { SectionCard } from "@/components/common/section-cards"

export const TRAFFIC_CARDS: SectionCard[] = [
  {
    key: "vehicle-sourcing",
    title: "Vehicle Sourcing",
    href: "/traffic/vehicle-sourcing",
    accessKey: "VEHICLE_RATE_SOURCING", // Maps to TRAFFIC.VEHICLE_RATE_SOURCING
  },
  {
    key: "vehicle-assignment",
    title: "Vehicle Assignment",
    href: "/traffic/vehicle-assignment",
    accessKey: "VEHICLE_ASSIGNMENT", // Maps to TRAFFIC.VEHICLE_ASSIGNMENT
  },
  {
    key: "loading-memo",
    title: "Loading Memo",
    href: "/traffic/loading-memo",
    accessKey: "LOADING_MEMO", // Maps to TRAFFIC.LOADING_MEMO
  },
]
