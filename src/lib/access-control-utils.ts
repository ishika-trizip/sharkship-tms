import { AccessControlMap } from "../../next-auth"
import { SectionCard } from "@/components/common/section-cards"
import { MasterSectionCard } from "@/components/common/master-section-cards"
import { hasPageAccess } from "./permissions"

/**
 * Filters cards based on user's access control permissions
 * @param cards - All available cards for a section
 * @param department - Department key (e.g., "SALES", "TRAFFIC", "OPERATIONS")
 * @param accessControlMap - User's access control map from session
 * @param isAdmin - Whether the user is an admin (has access to all cards)
 * @returns Filtered cards that the user has access to
 */
export function filterCardsByAccess<T extends SectionCard | MasterSectionCard>(
  cards: T[],
  department: string,
  accessControlMap: AccessControlMap | undefined,
  isAdmin?: boolean
): T[] {
  // Admins have access to all cards
  if (isAdmin) {
    return cards
  }

  // If no access control map, return empty array (no access)
  if (!accessControlMap) {
    return []
  }

  // Filter cards based on access
  return cards.filter((card) => {
    // If card doesn't have accessKey, show it by default (for backwards compatibility)
    if (!card.accessKey) {
      return true
    }

    // Check if user has access to this page using stateless helper
    return hasPageAccess(accessControlMap, department, card.accessKey, isAdmin)
  })
}
