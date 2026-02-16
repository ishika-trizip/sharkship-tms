// Simple Google Maps JS API loader (Places library only)
// Phase-1: used for address autocomplete

// We intentionally keep types loose (`any`) to avoid needing
// `@types/google.maps` right now.
let googleMapsPromise: Promise<any> | null = null

export function loadGoogleMapsPlaces(): Promise<any> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only be loaded in the browser"))
  }

  // Already loaded
  if ((window as any).google?.maps?.places) {
    return Promise.resolve((window as any).google)
  }

  if (!googleMapsPromise) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY
    if (!apiKey) {
      return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_KEY is not configured"))
    }

    googleMapsPromise = new Promise((resolve, reject) => {
      // If a script tag already exists, reuse it
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="maps.googleapis.com/maps/api/js"]'
      )
      if (existingScript) {
        existingScript.addEventListener("load", () => {
          resolve((window as any).google)
        })
        existingScript.addEventListener("error", () => {
          reject(new Error("Failed to load Google Maps script"))
        })
        return
      }

      const script = document.createElement("script")
      // Use loading=async as per latest Google best practices
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&v=weekly&loading=async`
      script.async = true
      script.defer = true

      script.onload = () => {
        if ((window as any).google?.maps?.places) {
          resolve((window as any).google)
        } else {
          reject(new Error("Google Maps Places library not available after load"))
        }
      }
      script.onerror = () => reject(new Error("Failed to load Google Maps script"))

      document.head.appendChild(script)
    })
  }

  return googleMapsPromise
}

export type ParsedGoogleAddress = {
  fullAddress: string
  city?: string
  state?: string
  pincode?: string
  country?: string
  lat?: number
  lng?: number
}

// Helper to extract structured address parts from a PlaceResult-like object.
// Supports both legacy Places and the new fetchFields/toJSON shape.
export function parsePlaceToAddress(place: any): ParsedGoogleAddress {
  const components: Array<{
    types: string[]
    long_name?: string
    short_name?: string
    longName?: string
    shortName?: string
    longText?: string
    shortText?: string
  }> = place?.addressComponents || place?.address_components || []

  const get = (type: string) => {
    const comp = components.find((c) => c.types?.includes(type))
    return (
      comp?.long_name ||
      comp?.short_name ||
      (comp as any)?.longName ||
      (comp as any)?.shortName ||
      (comp as any)?.longText ||
      (comp as any)?.shortText ||
      undefined
    )
  }

  const city =
    get("locality") ||
    get("sublocality_level_1") ||
    get("administrative_area_level_2") ||
    undefined

  const state = get("administrative_area_level_1") || undefined
  const pincode = get("postal_code") || undefined
  const country = get("country") || undefined

  const location = place.location || place.geometry?.location || undefined

  const lat =
    typeof location?.lat === "function" ? location.lat() : location?.lat
  const lng =
    typeof location?.lng === "function" ? location.lng() : location?.lng

  return {
    fullAddress: place.formattedAddress ?? place.formatted_address ?? "",
    city,
    state,
    pincode,
    country,
    lat,
    lng,
  }
}

