"use client"

import { useState, useEffect } from "react"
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
import { useFormContext } from "react-hook-form"
import { verifyPANAction, PanVerifyResult } from "@/actions/verification/verify-pan"
import { isValidPanFormat } from "@/lib/validators/pan"

type PanFieldProps<T extends Record<string, unknown>> = {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  onVerificationChange?: (status: "VALID" | null) => void
}

export function PanField<T extends Record<string, unknown>>({
  control,
  name,
  label = "PAN Number",
  onVerificationChange,
  
}: PanFieldProps<T>) {
  const [localError, setLocalError] = useState<string | null>(null)
  const form = useFormContext<T>()
  const watchedValue = form.watch(name) as string | undefined

  const verifyMutation = useMutation<
    PanVerifyResult,
    Error,
    string
  >({
    mutationFn: verifyPANAction,

    onSuccess: (result) => {
      if (!result.success) {
        setLocalError(result.message)
        onVerificationChange?.(null)

        return
      }

      setLocalError(null)
      onVerificationChange?.("VALID")

    },

    onError: () => {
      setLocalError("Verification failed. Please try again.")
    },
  })

  /* 🔥 Reset verification when PAN is cleared */
  useEffect(() => {
    const trimmed = (watchedValue ?? "").trim()

    if (!trimmed) {
      verifyMutation.reset()
      setLocalError(null)
    }
  }, [watchedValue])

  const handleVerify = (value: string) => {
    const trimmed = (value || "").trim().toUpperCase()

    if (!trimmed) {
      setLocalError("Enter PAN to verify")
      return
    }

    if (!isValidPanFormat(trimmed)) {
      setLocalError("Invalid PAN format (e.g. ABCDE1234F)")
      return
    }

    setLocalError(null)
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
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  {...field}
                  value={strVal}
                  onChange={(e) => {
                    const cleaned = e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                    field.onChange(cleaned)

                    // 🔥 Reset verification on change
                    verifyMutation.reset()
                    setLocalError(null)
                    onVerificationChange?.(null)   // 🔥 important

                  }}
                />
              </FormControl>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleVerify(strVal)}
                disabled={
                  verifyMutation.isPending ||
                  strVal.length !== 10 ||
                  !isValidPanFormat(strVal)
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

            {/* Success Box */}
            {verifyMutation.data?.status === "VALID" &&
              verifyMutation.data.data && (
                <div className="mt-3 rounded-md border bg-green-50 p-3 text-sm">
                  <div className="flex items-center gap-2 text-green-700 font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    PAN Verified
                  </div>

                  <p>
                    <strong>Name:</strong>{" "}
                    {verifyMutation.data.data.name}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    {verifyMutation.data.data.panStatus}
                  </p>

                  <p>
                    <strong>Aadhaar Linked:</strong>{" "}
                    {verifyMutation.data.data.aadhaarSeedingStatus === "Y"
                      ? "Yes"
                      : "No"}
                  </p>
                </div>
              )}
          </FormItem>
        )
      }}
    />
  )
}
