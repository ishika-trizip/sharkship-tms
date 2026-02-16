"use client"

import { useSession } from "next-auth/react"
import { useMemo } from "react"
import {
  hasPageAccess,
  hasDepartmentAccess,
  canRead,
  canCreate,
  canUpdate,
  canDelete,
  canExport,
  canImport,
  getPagePermissions,
  getAccessiblePages,
  type PermissionAction,
} from "@/lib/permissions"

/**
 * Custom hook for easy access to permission helpers
 * 
 * @example
 * ```tsx
 * const { canCreate, canUpdate, hasAccess } = usePermissions("SALES", "ENQUIRY")
 * 
 * if (canCreate) {
 *   return <CreateButton />
 * }
 * ```
 */
export function usePermissions(department: string, page: string) {
  const { data: session } = useSession()
  const accessControlMap = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  // Memoize permission checks to avoid recalculation on every render
  const permissions = useMemo(() => {
    return {
      // Boolean checks
      hasAccess: hasPageAccess(accessControlMap, department, page, isAdmin),
      canRead: canRead(accessControlMap, department, page, isAdmin),
      canCreate: canCreate(accessControlMap, department, page, isAdmin),
      canUpdate: canUpdate(accessControlMap, department, page, isAdmin),
      canDelete: canDelete(accessControlMap, department, page, isAdmin),
      canExport: canExport(accessControlMap, department, page, isAdmin),
      canImport: canImport(accessControlMap, department, page, isAdmin),

      // Get all permissions as array
      permissions: getPagePermissions(accessControlMap, department, page, isAdmin),

      // Check if user has any write permission
      hasWriteAccess: [
        canCreate(accessControlMap, department, page, isAdmin),
        canUpdate(accessControlMap, department, page, isAdmin),
        canDelete(accessControlMap, department, page, isAdmin),
      ].some(Boolean),

      // Admin flag
      isAdmin: isAdmin || false,

      // Raw access control map (for custom checks)
      accessControlMap,
    }
  }, [accessControlMap, department, page, isAdmin])

  return permissions
}

/**
 * Hook for department-level permissions
 * 
 * @example
 * ```tsx
 * const { hasAccess, accessiblePages } = useDepartmentPermissions("SALES")
 * ```
 */
export function useDepartmentPermissions(department: string) {
  const { data: session } = useSession()
  const accessControlMap = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  const permissions = useMemo(() => {
    return {
      hasAccess: hasDepartmentAccess(accessControlMap, department, isAdmin),
      accessiblePages: getAccessiblePages(accessControlMap, department, isAdmin),
      isAdmin: isAdmin || false,
      accessControlMap,
    }
  }, [accessControlMap, department, isAdmin])

  return permissions
}

/**
 * Hook for checking if user has a specific permission action
 * 
 * @example
 * ```tsx
 * const canCreateEnquiry = useHasPermission("SALES", "ENQUIRY", "CREATE")
 * ```
 */
export function useHasPermission(
  department: string,
  page: string,
  action: PermissionAction
): boolean {
  const { data: session } = useSession()
  const accessControlMap = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  return useMemo(() => {
    const permissions = getPagePermissions(accessControlMap, department, page, isAdmin)
    return permissions.includes(action)
  }, [accessControlMap, department, page, action, isAdmin])
}

/**
 * Hook for accessing the raw accessControlMap
 * Use this when you need to do custom permission checks
 * 
 * @example
 * ```tsx
 * const accessControlMap = useAccessControlMap()
 * ```
 */
export function useAccessControlMap() {
  const { data: session } = useSession()
  return session?.user?.accessControlMap
}
