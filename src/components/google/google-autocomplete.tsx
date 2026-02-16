"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { ParsedGoogleAddress } from "./google-loader"
import { autocompleteAddress } from "@/actions/location/autocomplete-address"
import { getPlaceDetails } from "@/actions/location/get-place-details"
import { toast } from "sonner"

export type GoogleAutocompleteAddress = ParsedGoogleAddress & {
  placeId?: string
}

type GoogleAutocompleteProps = {
  /** Current input value (for controlled usage with forms) */
  value: string
  /** Called on every manual change in the input */
  onChange: (value: string) => void
  /** Called when user selects a place from suggestions */
  onAddressSelect?: (address: GoogleAutocompleteAddress) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  /** When true, autocomplete API is only called after user types (not on initial/programmatic value) */
  disableAutoTrigger?: boolean
}

type Suggestion = {
  description: string
  placeId: string
}

/**
 * Debounced, backend-driven autocomplete using our own Input + dropdown.
 * Backend hits Google Places HTTP API; we only send final placeId for details.
 */
export function GoogleAutocompleteInput({
  value,
  onChange,
  onAddressSelect,
  placeholder = "Search address...",
  disabled,
  className,
  disableAutoTrigger = false,
}: GoogleAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value || "")
  const [debouncedValue, setDebouncedValue] = useState("")
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const suppressNextDebounceRef = useRef(false)
  const isSelectingRef = useRef(false)
  const hasUserTypedRef = useRef(false)

  // Keep internal state in sync if parent value changes from outside
  // But skip if we're in the middle of selecting (to prevent dropdown from reopening)
  useEffect(() => {
    if (isSelectingRef.current) return
    setInputValue(value || "")
    // When disableAutoTrigger: keep debouncedValue empty so API is not called for programmatic value
    if (disableAutoTrigger) {
      setDebouncedValue("")
      setSuggestions([])
      setOpen(false)
    }
  }, [value, disableAutoTrigger])

  // Debounce the text input
  useEffect(() => {
    if (isSelectingRef.current) return
    if (suppressNextDebounceRef.current) {
      suppressNextDebounceRef.current = false
      setDebouncedValue("")
      setSuggestions([])
      setOpen(false)
      return
    }
    // When disableAutoTrigger: only debounce (and thus trigger API) after user has typed
    if (disableAutoTrigger && !hasUserTypedRef.current) {
      setDebouncedValue("")
      setSuggestions([])
      setOpen(false)
      return
    }
    if (!inputValue || inputValue.trim().length < 2) {
      setDebouncedValue("")
      setSuggestions([])
      setOpen(false)
      return
    }
    const id = setTimeout(() => {
      setDebouncedValue(inputValue.trim())
    }, 400)
    return () => clearTimeout(id)
  }, [inputValue, disableAutoTrigger])

  // Call backend autocomplete with debounced query
  useEffect(() => {
    if (!debouncedValue) return

    let cancelled = false
    setLoading(true)

    autocompleteAddress(debouncedValue)
    .then((suggestions) => {
      if (cancelled) return
  
      setSuggestions(suggestions)
      setOpen(suggestions.length > 0)
    })
      .catch((err) => {
        if (cancelled) return
        console.error("Autocomplete error:", err)
        setSuggestions([])
        setOpen(false)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [debouncedValue])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    hasUserTypedRef.current = true
    setInputValue(v)
    onChange(v)
  }

  const handleSelect = async (suggestion: Suggestion) => {
    // Mark that we're selecting to prevent sync effect from reopening dropdown
    isSelectingRef.current = true
    setOpen(false)
    setSuggestions([])
    // Prevent immediate re-query after programmatic change
    suppressNextDebounceRef.current = true
    setInputValue(suggestion.description)
    onChange(suggestion.description)

    try {
      const details = await getPlaceDetails(suggestion.placeId)
    
      onAddressSelect?.(details)
    
    } catch (error) {
      console.error("Error getting place details:", error)
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to fetch place details"
      )
    } finally {
      setTimeout(() => {
        isSelectingRef.current = false
      }, 100)
    }
  }

  const showDropdown = useMemo(
    () => open && suggestions.length > 0 && !disabled,
    [open, suggestions.length, disabled]
  )

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <Input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
      />

      {showDropdown && (
        <div className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md">
          {loading && (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              Searching…
            </div>
          )}

          {!loading &&
            suggestions.map((s) => (
              <button
                key={s.placeId}
                type="button"
                className="flex w-full items-start px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                onClick={() => handleSelect(s)}
              >
                {s.description}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}


