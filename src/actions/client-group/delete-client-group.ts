'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'

export type DeleteClientGroupInput = {
  delete_reason: string
}

export type DeleteClientGroupResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function deleteClientGroup(
  id: number,
  input: DeleteClientGroupInput
): Promise<DeleteClientGroupResult> {

  const session = await auth()

  // 🔐 No token
  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-group/delete/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.accessToken}`,
    },
    body: JSON.stringify(input),
    cache: 'no-store',
  })

  const result = await response.json().catch(() => ({}))

  // 🔐 Backend auth failures
  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  // ❌ Business errors (404, 409 etc.)
  if (!response.ok && response.status < 500) {
    return {
      success: false,
      message: result.message || 'Failed to delete client group',
      errorCode: result.errorCode,
    }
  }

  // 💥 Real crash
  if (!response.ok) {
    throw new Error('Server error. Please try again later.')
  }

  return {
    success: true,
    message: result.message || 'Client group deleted successfully',
  }
}
