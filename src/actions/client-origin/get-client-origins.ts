'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { QueryStatus } from '@/constants'
import { notFound, redirect } from 'next/navigation'

export type ClientOrigin = {
  id: number
  clientOriginCode: string
  clientGroup?: string | null
  clientName?: string | null
  originName: string
  clientIndustries?: string | null
  originBranches?: string | null
  primaryPhoneNo?: string | null
  secondaryPhoneNo?: string | null
  email?: string | null
  registeredAddress?: string | null
  city?: string | null
  state?: string | null
  pincode?: string | null
  googlePlaceId?: string | null
  latitude?: number | null
  longitude?: number | null
  billingType?: string | null
  rateType?: string | null
  geoVerified?: boolean | null
  status: QueryStatus
  kam: string
  bdManager: string
  opsManager: string
  created_at?: string | Date | null
  created_by?: string | null
  updated_at?: string | Date | null
  updated_by?: string | null
}

export type ClientOriginListResponse = {
  success: boolean
  message: string
  data: ClientOrigin[]
  columns?: string[]
  count: number
}

/**
 * Server action to fetch client origins.
 * Expects backend endpoint: GET /client-origin/display
 */
export async function getClientOrigins(): Promise<ClientOriginListResponse> {
  const session = await auth()

  if (!session?.accessToken || session.error === 'RefreshAccessTokenError') {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-origin/display`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
    },
    cache: 'no-store',
  })

  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  if (response.status === 404) {
    notFound()
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `Failed to fetch client origins: ${response.status}`)
  }

  const result: ClientOriginListResponse = await response.json()

  if (!result.success) {
    throw new Error(result.message)
  }

  return result
}
