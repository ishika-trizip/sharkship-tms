'use server'

import { auth } from 'auth'
import { redirect } from 'next/navigation'
import { BASE_URL } from '@/lib/constant'
import { BillingOn, BillingType, QueryStatus } from '@/constants'

export type UpdateClientInput = {
  clientName?: string
  clientGroupId?: number
  industryTypeIds?: number[]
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
  billingType?: BillingType
  billingOn?: BillingOn
  creditPeriod?: number
  status?: QueryStatus
}

export type UpdateClientResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function updateClient(
  id: number,
  input: UpdateClientInput
): Promise<UpdateClientResult> {
  const session = await auth()

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client/update/${id}`, {
    method: 'PATCH',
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
    message: result?.message ?? 'Client updated successfully',
  }
}

