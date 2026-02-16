'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { QueryStatus, KycStatus, BillingType, BillingMethod, RateType, BillingOn } from '@/constants'
import { notFound, redirect } from 'next/navigation'


export type Client = {
  id: number
  clientCode: string
  clientName: string

  // Optional group info (flattened to string)
  clientGroup?: string | null // Group name as string

  // Material Types (flattened from clientIndustries relation)
  clientIndustries?: string | null // Comma-separated industry names

  // Contact
  primaryPhoneNo?: string | null
  // secondaryPhoneNo?: string | null
  email?: string | null

  // Address
  registeredAddress?: string | null
  city?: string | null
  state?: string | null
  pincode?: string | null
  // country?: string | null
  googlePlaceId?: string | null
  latitude?: number | null
  longitude?: number | null

  // Business/commercial
  pan?: string | null
  rateType?: RateType | null
  billingMethod?: BillingMethod | null
  billingType?: BillingType | null
  billingOn?: BillingOn | null
  creditPeriod?: number | null

  status: QueryStatus
  kycStatus?: KycStatus

  // remarks?: string | null

  // Audit fields from SoftDeleteEntity / DateEntity
  created_at?: string | Date | null
  created_by?: string | null
  updated_at?: string | Date | null
  updated_by?: string | null
  deleted_at?: string | Date | null
  deleted_by?: string | null
  delete_reason?: string | null
  is_active?: boolean
}

export type ClientListResponse = {
  success: boolean
  message: string
  data: Client[]
  columns?: string[] // Column IDs to show in table (from backend visibility)
  count: number
}

/**
 * Server action to fetch clients.
 * Expects backend endpoint: GET /client/display
 */
export async function getClients(): Promise<ClientListResponse> {
  const session = await auth()

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')   // 401 case
  }

  const response = await fetch(`${BASE_URL}/client/display`, {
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
    throw new Error(errorData.message || `Failed to fetch clients: ${response.status}`)
  }

  const result: ClientListResponse = await response.json()

  if (!result.success) {
    throw new Error(result.message)
  }

  return result
} 
