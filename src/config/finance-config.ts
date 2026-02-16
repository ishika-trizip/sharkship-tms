import { SectionCard } from "@/components/common/section-cards"

export const FINANCE_CARDS: SectionCard[] = [
  {
    key: "vendor-advance",
    title: "Vendor Advance",
    href: "/finance/vendor-advance",
    count: 33,
    accessKey: "VENDOR_ADVANCE", // Maps to FINANCE.VENDOR_ADVANCE
  },
  {
    key: "vendor-balance",
    title: "Vendor Balance",
    href: "/finance/vendor-balance",
    count: 1,
    accessKey: "VENDOR_BALANCE", // Maps to FINANCE.VENDOR_BALANCE
  },
  {
    key: "vendor-ledger",
    title: "Vendor Ledger",
    href: "/finance/vendor-ledger",
    count: 1,
    accessKey: "VENDOR_LEDGER", // Maps to FINANCE.VENDOR_LEDGER
  },
  {
    key: "customer-ledger",
    title: "Customer Ledger",
    href: "/finance/customer-ledger",
    count: 1,
    accessKey: "CUSTOMER_LEDGER", // Maps to FINANCE.CUSTOMER_LEDGER
  },
  {
    key: "customer-billing",
    title: "Customer Billing",
    href: "/finance/customer-billing",
    count: 1,
    accessKey: "CUSTOMER_BILLING", // Maps to FINANCE.CUSTOMER_BILLING
  },
]
