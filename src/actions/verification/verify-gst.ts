"use server"

import { auth } from "auth"
import { redirect } from "next/navigation"
import { BASE_URL } from "@/lib/constant"

export type GstVerifyStatus =
  | "VALID"
  | "INVALID_FORMAT"
  | "NOT_FOUND"
  | "INACTIVE"
  | "ERROR"

export type GstVerifyResult = {
  success: boolean
  status: GstVerifyStatus
  data?: {
    gstin: string
    legalName?: string
    tradeName?: string
    registrationStatus?: string
    mobile?: string
    email?: string
  }
  message: string
}

export async function verifyGSTAction(
  gstin: string
): Promise<GstVerifyResult> {
  const session = await auth()

  if (!session?.accessToken) {
    redirect("/sign-in")
  }

  const formattedGstin = (gstin || "").trim().toUpperCase()

  try {
    const response = await fetch(`${BASE_URL}/api/gstin/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ gstin: formattedGstin }),
      cache: "no-store",
    })

    if (response.status === 401) redirect("/sign-in")
    if (response.status === 403) redirect("/403")

    const result = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        status: "ERROR",
        message: result?.message || "GST verification failed",
      }
    }

    // 🔥 Normalize backend response
    if (result?.success && result?.data?.verified) {
      return {
        success: true,
        status: "VALID",
        message: "GST verified successfully",
        data: {
          gstin: result.data.gstin,
          legalName: result.data.legalName,
          tradeName: result.data.tradeName,
          registrationStatus: result.data.registrationStatus,
          mobile: result.data.mobile,
          email: result.data.email,
        },
      }
    }

    return {
      success: false,
      status: "NOT_FOUND",
      message: result?.message || "GST not found",
    }

  } catch (error) {
    return {
      success: false,
      status: "ERROR",
      message: "Verification failed. Please try again.",
    }
  }
}
