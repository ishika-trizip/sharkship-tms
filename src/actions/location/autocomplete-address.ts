'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import { redirect } from 'next/navigation'


export type AddressSuggestion = {
  description: string
  placeId: string
}

export type AutocompleteAddressResult = {
  success: boolean
  suggestions: AddressSuggestion[]
  message?: string
}

export async function autocompleteAddress(
  query: string
): Promise<AddressSuggestion[]> {

  const trimmed = query.trim()

  if (!trimmed || trimmed.length < 2) {
    return []
  }

  const session = await auth()

  if (!session?.accessToken) {
    redirect('/sign-in')
  }

  const response = await fetch(
    `${BASE_URL}/location/autocomplete?q=${encodeURIComponent(trimmed)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      cache: 'no-store',
    }
  )

  if (response.status === 401) {
    redirect('/sign-in')
  }

  if (response.status === 403) {
    redirect('/403')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data?.message || `Autocomplete failed (${response.status})`
    )
  }

  return (data?.suggestions || []) as AddressSuggestion[]
}