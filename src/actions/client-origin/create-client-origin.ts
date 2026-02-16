'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'
import { BillingMethod, QueryStatus, RateType } from '@/constants'

export type CreateClientOriginInput = {
  clientId: number
  originName: string
  cx?: string
  cxManager?: string
  kam: string
  bdManager: string
  implantMapping?: string
  opsManager: string
  supplyPoc?: string
  supplyManager?: string
  advancePayment?: string
  branchTypeIds?: number[]
  primaryPhoneNo?: string
  secondaryPhoneNo?: string
  email?: string
  registeredAddress?: string
  city?: string
  state?: string
  pincode?: string
  googlePlaceId?: string
  latitude?: number
  longitude?: number
  pan?: string
  gst?: string
  panGstFromClient?: boolean
  billingMethod?: BillingMethod | null
  rateType?: RateType | null
  geoVerified?: boolean
}

export type CreateClientOriginResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function createClientOrigin(
  input: CreateClientOriginInput
): Promise<CreateClientOriginResult> {
  const session = await auth()

  if (!session?.accessToken || session.error === 'RefreshAccessTokenError') {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-origin/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
    },
    body: JSON.stringify(input),
    cache: 'no-store',
  })

  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  const result = await response.json().catch(() => null)

  if (!response.ok && response.status < 500) {
    return {
      success: false,
      message: result?.message ?? 'Something went wrong',
      errorCode: result?.errorCode,
    }
  }

  if (!response.ok) {
    throw new Error('Server error. Please try again later.')
  }

  return {
    success: true,
    message: result?.message ?? 'Client origin created successfully',
  }
}
