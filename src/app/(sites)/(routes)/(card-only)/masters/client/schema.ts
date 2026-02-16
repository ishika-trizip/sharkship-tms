import { z } from "zod"
import { BillingMethod, BillingOn, BillingType, KycStatus, QueryStatus, RateType } from "@/constants"
import { panRegex } from "@/lib/validators/pan"
import { gstRegex } from "@/lib/validators/gst"


export const CREDIT_PERIOD_OPTIONS = [
  { label: "0 Day", value: 0 },
  { label: "15 Days", value: 15 },
  { label: "20 Days", value: 20 },
  { label: "30 Days", value: 30 },
  { label: "45 Days", value: 45 },
  { label: "60 Days", value: 60 },
  { label: "90 Days", value: 90 },
] as const

export const ALLOWED_CREDIT_PERIODS: number[] = CREDIT_PERIOD_OPTIONS.map((opt) => opt.value)


// Phase-1 client form schema
export const clientSchema = z.object({
  clientCode: z.string().max(20).trim().optional(),
  clientName: z
    .string()
    .min(1, "Client name is required")
    .min(2, "Client name must be at least 2 characters")
    .trim(),

  // Group (optional)
  clientGroupId: z.number().int().positive().optional(),

  // Industry types (multiselect)
  industryTypeIds: z.array(z.number().int().positive()).optional(),

  // Contact
  primaryPhoneNo: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val || val === "") return true // Optional field
        // Remove spaces, dashes, parentheses, and country code
        const cleaned = val.replace(/[\s\-()]/g, "").replace(/^\+91/, "")
        // Must be exactly 10 digits starting with 6, 7, 8, or 9
        return /^[6-9]\d{9}$/.test(cleaned)
      },
      {
        message: "Invalid mobile number",
      }
    ),
  secondaryPhoneNo: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val || val === "") return true // Optional field
        // Remove spaces, dashes, parentheses, and country code
        const cleaned = val.replace(/[\s\-()]/g, "").replace(/^\+91/, "")
        // Must be exactly 10 digits starting with 6, 7, 8, or 9
        return /^[6-9]\d{9}$/.test(cleaned)
      },
      {
        message: "Invalid mobile number",
      }
    ),
  email: z
    .string()
    .email("Invalid email address")
    .trim()
    .optional()
    .or(z.literal("")),

  // Address
  registeredAddress: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  country: z.string().trim().optional(),
  googlePlaceId: z.string().trim().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),

  // Business / commercial
  pan: z
    .string()
    .trim()
    .max(10, "PAN must be 10 characters")
    .refine((val) => !val || panRegex.test(val.toUpperCase()), {
      message: "Invalid PAN format",
    })
    .optional(),
  gst: z
    .string()
    .trim()
    .max(15, "GSTIN must be 15 characters")
    .refine((val) => !val || gstRegex.test(val.toUpperCase()), {
      message: "Invalid GSTIN format",
    })
    .optional(),
  billingOn: z.enum([BillingOn.EPOD, BillingOn.HPOD]).optional(),
  billingType: z
    .enum([BillingType.NEFT, BillingType.CHEQUE, BillingType.RTGS])
    .optional(),
  creditPeriod: z
    .number()
    .int()
    .min(0, "Credit period cannot be negative")
    .refine(
      (val) => {
        if (val === undefined) return true
        return ALLOWED_CREDIT_PERIODS.includes(val as number)
      },
      {
        message: `Credit period must be one of: ${ALLOWED_CREDIT_PERIODS.join(", ")}`,
      }
    )
    .optional(),

  status: z
    .enum([QueryStatus.ACTIVE, QueryStatus.INACTIVE, QueryStatus.BLOCKED])
    .optional(),
  kycStatus: z
    .enum([
      KycStatus.PENDING,
      KycStatus.PARTIAL,
      KycStatus.VERIFIED,
      KycStatus.REJECTED,
    ])
    .optional(),
})

export type ClientFormValues = z.infer<typeof clientSchema>

// ---------- Mapping helpers (used by client form + actions) ----------

export function mapClientFormToCreateInput(values: ClientFormValues) {
  return {
    clientName: values.clientName,
    clientGroupId: values.clientGroupId,
    industryTypeIds:
      values.industryTypeIds?.length ? values.industryTypeIds : undefined,
    primaryPhoneNo: values.primaryPhoneNo || undefined,
    secondaryPhoneNo: values.secondaryPhoneNo || undefined,
    email: values.email || undefined,
    registeredAddress: values.registeredAddress || undefined,
    city: values.city || undefined,
    state: values.state || undefined,
    pincode: values.pincode || undefined,
    googlePlaceId: values.googlePlaceId || undefined,
    latitude: values.latitude,
    longitude: values.longitude,
    pan: values.pan || undefined,
    gst: values.gst || undefined,
    billingType: values.billingType,
    billingOn: values.billingOn,
    creditPeriod: values.creditPeriod,
  }
}

export function mapClientFormToUpdateInput(values: ClientFormValues) {
  return {
    clientName: values.clientName,
    clientGroupId: values.clientGroupId,
    industryTypeIds:
      values.industryTypeIds?.length ? values.industryTypeIds : undefined,
    primaryPhoneNo: values.primaryPhoneNo || undefined,
    secondaryPhoneNo: values.secondaryPhoneNo || undefined,
    email: values.email || undefined,
    registeredAddress: values.registeredAddress || undefined,
    city: values.city || undefined,
    state: values.state || undefined,
    pincode: values.pincode || undefined,
    googlePlaceId: values.googlePlaceId || undefined,
    latitude: values.latitude,
    longitude: values.longitude,
    pan: values.pan || undefined,
    gst: values.gst || undefined,
    billingType: values.billingType,
    billingOn: values.billingOn,
    creditPeriod: values.creditPeriod,
    status: values.status,
  }
}


