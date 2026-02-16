'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { QueryStatus } from '@/constants'
import type { Client } from './get-clients'

export type ClientForEdit = Omit<Client, 'clientGroup'> & {
  clientGroup?: {
    id: number
    groupName: string
    status: string
  } | null
  industryTypeIds?: number[] // Array of industry type IDs for form prefill
}

export type GetClientForEditResult = {
  success: boolean
  message: string
  data: ClientForEdit | null
}

/**
 * Server action to fetch a single client by ID for editing.
 * Expects backend endpoint: GET /client/edit/:id
 */
export async function getClientForEdit(
  id: number,
): Promise<GetClientForEditResult> {
  try {
    const session = await auth()

    if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
      throw new Error('Unauthorized - No access token found')
    }

    const response = await fetch(`${BASE_URL}/client/edit-display/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.message || `Failed to fetch client: ${response.status}`,
      )
    }

    const result: GetClientForEditResult = await response.json()

    if (!result.success) {
      throw new Error(result.message || 'Failed to fetch client')
    }

    console.log("[Get Client For Edit] result", result)

    return result
  } catch (error) {
    console.error('Error in getClientForEdit:', error)
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch client',
      data: null,
    }
  }
}
