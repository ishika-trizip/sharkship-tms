import { z } from "zod"
import { BillingMethod, QueryStatus, RateType } from "@/constants"
import { panRegex } from "@/lib/validators/pan"
import { gstRegex } from "@/lib/validators/gst"

export const clientOriginSchema = z.object({
  clientGroupId: z.number().int().positive().optional(),
  clientId: z.number().int().min(1, "Client is required"),
  originName: z
    .string()
    .min(1, "Origin name is required")
    .min(2, "Origin name must be at least 2 characters")
    .trim(),
  cx: z.string().trim().optional(),
  cxManager: z.string().trim().optional(),
  kam: z.string().min(1, "KAM is required").trim(),
  bdManager:  z.string().trim().optional(),
  implantMapping: z.string().trim().optional(),
  opsManager:  z.string().trim().optional(),
  supplyPoc: z.string().trim().optional(),
  supplyManager: z.string().trim().optional(),
  advancePayment: z.string().trim().optional(),
  branchTypeIds: z.array(z.number().int().positive()).optional(),
  primaryPhoneNo: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val || val === "") return true
        const cleaned = val.replace(/[\s\-()]/g, "").replace(/^\+91/, "")
        return /^[6-9]\d{9}$/.test(cleaned)
      },
      { message: "Invalid mobile number" }
    ),
  secondaryPhoneNo: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val || val === "") return true
        const cleaned = val.replace(/[\s\-()]/g, "").replace(/^\+91/, "")
        return /^[6-9]\d{9}$/.test(cleaned)
      },
      { message: "Invalid mobile number" }
    ),
  email: z
    .string()
    .email("Invalid email address")
    .trim()
    .optional()
    .or(z.literal("")),
  registeredAddress: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  googlePlaceId: z.string().trim().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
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
  panGstFromClient: z.boolean().optional(),
  billingType: z.enum([BillingMethod.FCM, BillingMethod.RCM]).optional(),
  rateType: z.enum([RateType.FTL, RateType.PMT]).optional(),
  status: z
    .enum([QueryStatus.ACTIVE, QueryStatus.INACTIVE, QueryStatus.BLOCKED])
    .optional(),
  geoVerified: z.boolean().optional(),
})

export type ClientOriginFormValues = z.infer<typeof clientOriginSchema>

export function mapClientOriginFormToCreateInput(values: ClientOriginFormValues) {
  const clientId = values.clientId
  if (!clientId || clientId < 1) {
    throw new Error("Client is required")
  }
  return {
    clientId,
    originName: values.originName,
    cx: values.cx || undefined,
    cxManager: values.cxManager || undefined,
    kam: values.kam ?? "",
    bdManager: values.bdManager ?? "",
    implantMapping: values.implantMapping || undefined,
    opsManager: values.opsManager ?? "",
    supplyPoc: values.supplyPoc || undefined,
    supplyManager: values.supplyManager || undefined,
    advancePayment: values.advancePayment || undefined,
    branchTypeIds: values.branchTypeIds?.length ? values.branchTypeIds : undefined,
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
    panGstFromClient: values.panGstFromClient,
    billingType: values.billingType,
    rateType: values.rateType,
    status: values.status,
    geoVerified: values.geoVerified,
  }
}
