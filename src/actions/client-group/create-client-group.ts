'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'


export type CreateClientGroupInput = {
  // groupCode?: string // Optional - backend auto-assigns
  groupName: string
  // status?: "ACTIVE" | "INACTIVE" // Optional - backend auto-sets to ACTIVE
}

export type CreateClientGroupResult = {
  success: boolean
  message: string
  errorCode?: string
  // data?: { id: number; groupCode: string; groupName: string; status: string }
}

export async function createClientGroup(
  input: CreateClientGroupInput
): Promise<CreateClientGroupResult> {
  // try {
  const session = await auth()

  // 🔐 No token → redirect immediately
  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    redirect('/sign-in')
  }

  const response = await fetch(`${BASE_URL}/client-group/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.accessToken}`,
    },
    body: JSON.stringify(input),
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
    message: result.message || 'Client group created successfully',
  }
}
