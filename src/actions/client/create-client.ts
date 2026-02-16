'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'
import { BillingOn, BillingType } from '@/constants'


export type CreateClientInput = {
  clientName: string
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
  gst?:string
  billingType?: BillingType | null
  billingOn?: BillingOn | null
  creditPeriod?: number
}

export type CreateClientResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function createClient(
  input: CreateClientInput
): Promise<CreateClientResult> {
    console.log(
      '[create-client] createClient called with payload (will send to POST /client/create):',
      JSON.stringify(input, null, 2)
    )

    const session = await auth()

    if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
      redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client/create`, {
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
      message: result.message || `Something went wrong`,
      errorCode: result.errorCode,
    }
  }

  // 💥 Real server crash
  if (!response.ok) {
    throw new Error('Server error. Please try again later.')
  }

  return {
    success: true,
    message: result.message || 'Client created successfully',
  }
}