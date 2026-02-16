"use server"

import { auth } from "auth"
import { redirect } from "next/navigation"
import { BASE_URL } from "@/lib/constant"

export type PanVerifyStatus =
  | "VALID"
  | "INVALID_FORMAT"
  | "NOT_FOUND"
  | "ERROR"

export type PanVerifyResult = {
  success: boolean
  status: PanVerifyStatus
  data?: {
    pan: string
    name?: string
    panStatus?: string
    aadhaarSeedingStatus?: string
  }
  message: string
}

export async function verifyPANAction(
  pan: string
): Promise<PanVerifyResult> {
  const session = await auth()

  if (!session?.accessToken) {
    redirect("/sign-in")
  }

  const formattedPan = (pan || "").trim().toUpperCase()

  try {
    const res = await fetch(`${BASE_URL}/api/pan/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ pan: formattedPan }),
      cache: "no-store",
    })

    if (res.status === 401) redirect("/sign-in")
    if (res.status === 403) redirect("/403")

    const result = await res.json().catch(() => null)

    if (!res.ok) {
      return {
        success: false,
        status: "ERROR",
        message: result?.message || "PAN verification failed",
      }
    }

    // 🔥 Normalize backend response
    if (result?.success && result?.data?.verified) {
      return {
        success: true,
        status: "VALID",
        message: "PAN verified successfully",
        data: {
          pan: result.data.pan,
          name: result.data.registeredName,
          panStatus: result.data.panStatus,
          aadhaarSeedingStatus: result.data.aadhaarSeedingStatus,
        },
      }
    }

    return {
      success: false,
      status: "NOT_FOUND",
      message: result?.message || "PAN not found",
    }

  } catch (error) {
    return {
      success: false,
      status: "ERROR",
      message: "Verification failed. Please try again.",
    }
  }
}
