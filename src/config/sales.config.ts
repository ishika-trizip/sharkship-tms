import { SectionCard } from "@/components/common/section-cards"

export const SALES_CARDS: SectionCard[] = [
  {
    key: "enquiry",
    title: "List Enquiry",
    href: "/sales/enquiry",
    count: 33,
    accessKey: "ENQUIRY", // Maps to SALES.ENQUIRY in accessControlMap
  },
  {
    key: "rate-confirmation",
    title: "Rate Confirmation",
    href: "/sales/rate-confirmation",
    count: 1,
    accessKey: "RATE_CONFIRMATION", // Maps to SALES.RATE_CONFIRMATION
  },
  {
    key: "kyc",
    title: "Customer KYC",
    href: "/sales/customer-kyc",
    count: 1,
    accessKey: "CUSTOMER_KYC", // Maps to SALES.CUSTOMER_KYC
  },
]
