'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { ToggleStatus } from '@/constants'
import { redirect } from 'next/navigation'


export type UpdateClientGroupInput = {
  groupName: string // Required - backend validates this
  status?: ToggleStatus // Optional - ACTIVE / INACTIVE only
}

export type UpdateClientGroupResult = {
  success: boolean
  message: string
  errorCode?: string
}

export async function updateClientGroup(
  id: number,
  input: UpdateClientGroupInput
): Promise<UpdateClientGroupResult> {
  // try {
  const session = await auth()
  // 🔐 No token
  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-group/update/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.accessToken}`,
    },
    body: JSON.stringify(input),
    cache: 'no-store',
  })

  const result = await response.json().catch(() => ({}))

  // 🔐 Backend auth failure
  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  // ❌ Business errors (400, 404, 409)
  if (!response.ok && response.status < 500) {
    return {
      success: false,
      message: result.message || 'Something went wrong',
      errorCode: result.errorCode,
    }
  }

  // 💥 Real server crash
  if (!response.ok) {
    throw new Error('Server error. Please try again later.')
  }

  return {
    success: true,
    message: result.message || 'Client group updated successfully',
  }
}
