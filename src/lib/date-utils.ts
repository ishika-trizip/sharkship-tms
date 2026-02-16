import { format } from "date-fns"

/**
 * Format date for table/UI display
 * 
 * @param date - Date string (ISO format) or Date object or null/undefined
 * @param formatPattern - Optional custom format pattern (default: "dd/MM/yyyy hh:mm a")
 * @returns Formatted date string or "-" if invalid/missing
 * 
 * @example
 * formatDateForDisplay("2026-02-09T15:27:00.000Z")
 * // Returns: "09/02/2026 08:57 PM"
 * 
 * @example
 * formatDateForDisplay(new Date(), "dd MMM yyyy")
 * // Returns: "09 Feb 2026"
 */
export function formatDateForDisplay(
  date: string | Date | null | undefined,
  formatPattern: string = "dd/MM/yyyy hh:mm a"
): string {
  if (!date) return "-"
  
  try {
    const dateObj = date instanceof Date ? date : new Date(date)
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return "-"
    }
    
    return format(dateObj, formatPattern)
  } catch (error) {
    console.warn("Error formatting date:", error)
    return "-"
  }
}

/**
 * Format date for table display (standard format)
 * Alias for formatDateForDisplay with default format
 */
export const formatTableDate = formatDateForDisplay

/**
 * Format date only (without time)
 * 
 * @example
 * formatDateOnly("2026-02-09T15:27:00.000Z")
 * // Returns: "09/02/2026"
 */
export function formatDateOnly(date: string | Date | null | undefined): string {
  return formatDateForDisplay(date, "dd/MM/yyyy")
}

/**
 * Format time only (without date)
 * 
 * @example
 * formatTimeOnly("2026-02-09T15:27:00.000Z")
 * // Returns: "08:57 PM"
 */
export function formatTimeOnly(date: string | Date | null | undefined): string {
  return formatDateForDisplay(date, "hh:mm a")
}

/**
 * Check if two dates are equal (ignoring time)
 * Useful for checking if updated_at === created_at
 */
export function areDatesEqual(
  date1: string | Date | null | undefined,
  date2: string | Date | null | undefined
): boolean {
  if (!date1 || !date2) return false
  
  try {
    const date1Obj = date1 instanceof Date ? date1 : new Date(date1)
    const date2Obj = date2 instanceof Date ? date2 : new Date(date2)
    
    if (isNaN(date1Obj.getTime()) || isNaN(date2Obj.getTime())) {
      return false
    }
    
    return date1Obj.getTime() === date2Obj.getTime()
  } catch {
    return false
  }
}
