"use client"

import { useState, useRef } from "react"
import { useMutation } from "@tanstack/react-query"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle2 } from "lucide-react"
import type { Control, FieldPath } from "react-hook-form"
import {
  verifyGSTAction,
  GstVerifyResult,
} from "@/actions/verification/verify-gst"
import { isValidGstFormat } from "@/lib/validators/gst"

type GstFieldProps<T extends Record<string, unknown>> = {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  onVerified?: (data: {
    gst: string
    pan: string
    legalName?: string
  }) => void
}

export function GSTField<T extends Record<string, unknown>>({
  control,
  name,
  label = "GSTIN",
  onVerified,
}: GstFieldProps<T>) {
  const [localError, setLocalError] = useState<string | null>(null)
  const lastVerifiedRef = useRef<string | null>(null)

  const verifyMutation = useMutation<
    GstVerifyResult,
    Error,
    string
  >({
    mutationFn: verifyGSTAction,

    onSuccess: (result, gst) => {
      if (!result.success) {
        setLocalError(result.message)
        return
      }

      setLocalError(null)
      lastVerifiedRef.current = gst

      if (result.status === "VALID" && result.data) {
        onVerified?.({
          gst: result.data.gstin,
          pan: result.data.gstin.substring(2, 12),
          legalName: result.data.legalName,
        })
      }
    },

    onError: () => {
      setLocalError("Verification failed. Please try again.")
    },
  })

  const handleVerify = (value: string) => {
    const trimmed = (value || "").trim().toUpperCase()

    if (!trimmed) {
      setLocalError("Enter GSTIN to verify")
      return
    }

    if (!isValidGstFormat(trimmed)) {
      setLocalError("Invalid GSTIN format")
      return
    }

    if (lastVerifiedRef.current === trimmed) return

    verifyMutation.mutate(trimmed)
  }

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const strVal = String(field.value ?? "")

        return (
          <FormItem>
            <FormLabel>{label}</FormLabel>

            <div className="flex gap-2">
              <FormControl>
                <Input
                  placeholder="29AABCU9123G1Z5"
                  maxLength={15}
                  {...field}
                  value={strVal}
                  onChange={(e) => {
                    const cleaned = e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                    field.onChange(cleaned)
                    setLocalError(null)

                    // 🔥 Reset verification if value changes
                    if (lastVerifiedRef.current && lastVerifiedRef.current !== cleaned) {
                      lastVerifiedRef.current = null
                      verifyMutation.reset()
                    }
                  }}
                />
              </FormControl>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleVerify(strVal)}
                disabled={
                  verifyMutation.isPending ||
                  strVal.length !== 15 ||
                  !isValidGstFormat(strVal)
                }
              >
                {verifyMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Verify"
                )}
              </Button>
            </div>

            <FormMessage />

            {/* Error */}
            {localError && (
              <p className="text-sm text-destructive mt-1">
                {localError}
              </p>
            )}

            {/* Success */}
            {verifyMutation.data?.status === "VALID" &&
              verifyMutation.data.data && (
                <div className="mt-3 rounded-md border bg-green-50 p-3 text-sm">
                  <div className="flex items-center gap-2 text-green-700 font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    GST Verified
                  </div>

                  <p>
                    <strong>Legal Name:</strong>{" "}
                    {verifyMutation.data.data.legalName}
                  </p>
                  <p>
                    <strong>Trade Name:</strong>{" "}
                    {verifyMutation.data.data.tradeName}
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    {verifyMutation.data.data.registrationStatus}
                  </p>
                  <p>
                    <strong>Mobile:</strong>{" "}
                    {verifyMutation.data.data.mobile}
                  </p>
                  <p>
                    <strong>Email:</strong>{" "}
                    {verifyMutation.data.data.email}
                  </p>
                </div>
              )}
          </FormItem>
        )
      }}
    />
  )
}
