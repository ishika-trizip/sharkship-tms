'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { QueryStatus } from '@/constants'
import { redirect } from 'next/navigation'

export type ClientGroupOption = {
  label: string
  value: number
  status: QueryStatus
}

export type ClientGroupsDropdownResult = {
  success: boolean
  message?: string
  data?: ClientGroupOption[]
  errorCode?: string
}

/**
 * Server action to fetch client groups for dropdown.
 * Returns format: [{ label: "TATA GROUP", value: 1, status: "ACTIVE" }, ...]
 * Endpoint: GET /client-group/all
 */
export async function getClientGroupsDropdown(): Promise<ClientGroupsDropdownResult> {
  const session = await auth()

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-group/all`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
    },
    cache: 'no-store',
  })

  // 🔐 Auth failures
  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  const result = await response.json().catch(() => ({}))


  // ❌ Business errors (validation, duplicate etc.)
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
    data: result as ClientGroupOption[],
  }
}

