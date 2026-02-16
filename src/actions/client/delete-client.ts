'use server'

import { auth } from 'auth'
import { redirect } from 'next/navigation'
import { BASE_URL } from '@/lib/constant'

export type DeleteClientInput = {
  delete_reason?: string
}

export type DeleteClientResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function deleteClient(
  id: number,
  input?: DeleteClientInput
): Promise<DeleteClientResult> {
  const session = await auth()

  if (!session?.accessToken || session.error === 'RefreshAccessTokenError') {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client/delete/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
    },
    body: input ? JSON.stringify(input) : undefined,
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
      message: result?.message ?? 'Failed to delete client',
      errorCode: result?.errorCode,
    }
  }

  if (!response.ok) {
    throw new Error('Server error. Please try again later.')
  }

  return {
    success: true,
    message: result?.message ?? 'Client deleted successfully',
  }
}
