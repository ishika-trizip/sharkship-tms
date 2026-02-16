'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'

export type BranchTypeOption = {
  label: string
  value: number
}

/**
 * GET /client-origin/branch-types
 * Returns branch types for multiselect.
 */
export async function getBranchTypesDropdown(): Promise<BranchTypeOption[]> {
  const session = await auth()

  if (!session?.accessToken || session.error === 'RefreshAccessTokenError') {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-origin/branch-types`, {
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

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.message ?? `Failed to fetch branch types (${response.status})`)
  }

  const data = await response.json()
  return Array.isArray(data) ? data : []
}
