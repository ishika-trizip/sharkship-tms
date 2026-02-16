'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'

export type IndustryTypeOption = {
  label: string
  value: number
}

/**
 * GET /client/industry-types/all
 * Returns: IndustryTypeOption[]
 */
export async function getIndustryTypesDropdown(): Promise<IndustryTypeOption[]> {
  const session = await auth()

  if (!session?.accessToken) {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client/industry-types/all`, {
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

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      result?.message || `Failed to fetch industry types (${response.status})`
    )
  }

  return result as IndustryTypeOption[]
}
