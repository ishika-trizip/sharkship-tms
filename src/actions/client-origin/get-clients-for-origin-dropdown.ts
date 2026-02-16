'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'

export type ClientForOriginOption = {
  label: string
  value: number
  clientGroupId?: number
  pan?: string
  gst?: string
}

/**
 * GET /client/list-for-origin?clientGroupId= optional
 * Returns clients for dropdown; when clientGroupId provided, only clients in that group.
 */
export async function getClientsForOriginDropdown(
  clientGroupId?: number
): Promise<ClientForOriginOption[]> {
  const session = await auth()

  if (!session?.accessToken || session.error === 'RefreshAccessTokenError') {
    redirect('/sign-in')
  }

  const url = new URL(`${BASE_URL}/client/list-for-origin`)
  if (clientGroupId != null) {
    url.searchParams.set('clientGroupId', String(clientGroupId))
  }

  const response = await fetch(url.toString(), {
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
    throw new Error(err?.message ?? `Failed to fetch clients (${response.status})`)
  }

  const data = await response.json()
  console.log('clients for origin dropdown data', data)
  return Array.isArray(data) ? data : []
}
