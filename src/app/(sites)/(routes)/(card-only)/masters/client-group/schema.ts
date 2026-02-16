import { z } from "zod"
import { ToggleStatus } from "@/constants"

// Same pattern as client group form: groupCode/status optional for create,
// address fields are optional and UI-only for now. Status: ACTIVE/INACTIVE only.
export const clientGroupSchema = z.object({
  groupCode: z
    .string()
    .max(20, "Group code must be at most 20 characters")
    .trim()
    .optional(),
  groupName: z
    .string()
    .min(1, "Group name is required")
    .min(2, "Group name must be at least 2 characters")
    .trim(),
  status: z
    .enum([ToggleStatus.ACTIVE, ToggleStatus.INACTIVE])
    .optional(),

  // Phase-1 address fields (Google autocomplete driven)
  addressSearch: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: z.string().trim().optional(),
  country: z.string().trim().optional(),
})

export type ClientGroupFormValues = z.infer<typeof clientGroupSchema>

