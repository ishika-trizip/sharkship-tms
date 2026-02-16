import { SectionCard } from "@/components/common/section-cards"

export const OPERATIONS_CARDS: SectionCard[] = [
  {
    key: "delivery-epod",
    title: "Delivery Epod",
    href: "/operations/delivery-epod",
    count: 33,
    accessKey: "DELIVERY_EPOD_VEHICLE_TRACKING", // Maps to OPERATIONS.DELIVERY_EPOD_VEHICLE_TRACKING
  },
  {
    key: "generate-lr",
    title: "Generate LR",
    href: "/operations/lorry-receipt",
    count: 1,
    accessKey: "GENERATE_LR", // Maps to OPERATIONS.GENERATE_LR
  },
  {
    key: "original-pod",
    title: "Original Pod",
    href: "/operations/original-pod",
    count: 1,
    accessKey: "ORIGINAL_POD", // Maps to OPERATIONS.ORIGINAL_POD
  },
]
