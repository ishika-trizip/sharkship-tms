'use server'

import { BASE_URL } from '@/lib/constant'
import { auth } from 'auth'
import { ToggleStatus } from '@/constants'
import { notFound, redirect } from 'next/navigation'


export type ClientGroup = {
  id?: number
  groupCode?: string
  groupName?: string
  status?: ToggleStatus
  created_at?: Date 
  created_by?: string
  updated_at?: Date
  updated_by?: string
  deleted_at?: Date
  deleted_by?: string
  delete_reason?: string
  is_active?: boolean
}

export type ClientGroupResponse = {
  success: boolean
  message: string
  data: ClientGroup[]
  columns?: string[]
  count: number
}

/**
 * Server action to fetch client groups
 * Uses session to get auth token
 */

export async function getClientGroups(): Promise<ClientGroupResponse> {
  const session = await auth()

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')   // 401 case
  }

  const response = await fetch(`${BASE_URL}/client-group/display`, {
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
    throw new Error(errorData.message || `Failed to fetch client groups: ${response.status}`)
  }

  const result: ClientGroupResponse = await response.json()

  if (!result.success) {
    throw new Error(result.message)
  }

  return result
}
