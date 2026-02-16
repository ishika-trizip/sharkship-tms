'use server'

import { auth } from 'auth'
import { BASE_URL } from '@/lib/constant'
import type { GoogleAutocompleteAddress } from '@/components/google/google-autocomplete'
import { redirect } from 'next/navigation'

export type PlaceDetailsResponse = GoogleAutocompleteAddress & {
  placeId: string
}

export async function getPlaceDetails(
  placeId: string
): Promise<PlaceDetailsResponse> {
  if (!placeId) {
    throw new Error('placeId is required')
  }

  const session = await auth()

  if (!session?.accessToken) {
    redirect('/sign-in')
  }

  const response = await fetch(
    `${BASE_URL}/location/place-details?placeId=${encodeURIComponent(placeId)}`,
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

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.message || `Failed to fetch place details (${response.status})`
    )
  }

  const details = data?.data || {}

  return {
    fullAddress: details.registeredAddress ?? '',
    city: details.city ?? undefined,
    state: details.state ?? undefined,
    pincode: details.pincode ?? undefined,
    country: details.country ?? undefined,
    lat: details.lat ?? undefined,
    lng: details.lng ?? undefined,
    placeId: details.placeId ?? placeId,
  }
}