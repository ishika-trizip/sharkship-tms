import { AccessControlMap } from "../../next-auth"

/**
 * Permission Types
 */
export type PermissionAction = "READ" | "CREATE" | "UPDATE" | "DELETE" | "EXPORT" | "IMPORT"

export enum DepartmentCode {
  SALES = "SALES",
  TRAFFIC = "TRAFFIC",
  OPERATIONS = "OPERATIONS",
  FINANCE = "FINANCE",
  MASTER = "MASTER",
  SUPPORT = "SUPPORT",
}

export enum PageCode {
  // Sales
  ENQUIRY = "ENQUIRY",
  RATE_CONFIRMATION = "RATE_CONFIRMATION",
  CUSTOMER_KYC = "CUSTOMER_KYC",
  
  // Traffic
  VEHICLE_RATE_SOURCING = "VEHICLE_RATE_SOURCING",
  VEHICLE_ASSIGNMENT = "VEHICLE_ASSIGNMENT",
  LOADING_MEMO = "LOADING_MEMO",
  
  // Operations
  DELIVERY_EPOD_VEHICLE_TRACKING = "DELIVERY_EPOD_VEHICLE_TRACKING",
  GENERATE_LR = "GENERATE_LR",
  ORIGINAL_POD = "ORIGINAL_POD",
  
  // Finance
  VENDOR_ADVANCE = "VENDOR_ADVANCE",
  VENDOR_BALANCE = "VENDOR_BALANCE",
  VENDOR_LEDGER = "VENDOR_LEDGER",
  CUSTOMER_LEDGER = "CUSTOMER_LEDGER",
  CUSTOMER_BILLING = "CUSTOMER_BILLING",
  
  // Masters
  VENDOR_MASTER = "VENDOR_MASTER",
  CLIENT_GROUP_MASTER = "CLIENT_GROUP_MASTER",
  CLIENT_MASTER = "CLIENT_MASTER",
  CLIENT_ORIGIN_MASTER = "CLIENT_ORIGIN_MASTER",
  VEHICLE_MASTER = "VEHICLE_MASTER",
  RATE_MASTER = "RATE_MASTER",
  LOAD_UNLOAD_MASTER = "LOAD_UNLOAD_MASTER",
  
  // Support
  TICKETS = "TICKETS",
  COMPLAINTS = "COMPLAINTS",
}

/**
 * Check if user has access to a department
 */
export function hasDepartmentAccess(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  isAdmin?: boolean
): boolean {
  // Admins have access to everything
  if (isAdmin) return true
  
  if (!accessControlMap) return false
  return department in accessControlMap
}

/**
 * Check if user has access to a specific page in a department
 */
export function hasPageAccess(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  // Admins have access to everything
  if (isAdmin) return true
  
  if (!accessControlMap) return false
  
  const departmentAccess = accessControlMap[department]
  if (!departmentAccess) return false
  
  const pageAccess = departmentAccess[page]
  return pageAccess && pageAccess.length > 0
}

/**
 * Check if user has a specific permission action on a page
 */
export function hasPermission(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  action: PermissionAction,
  isAdmin?: boolean
): boolean {
  // Admins have all permissions
  if (isAdmin) return true
  
  if (!accessControlMap) return false
  
  const departmentAccess = accessControlMap[department]
  if (!departmentAccess) return false
  
  const pageAccess = departmentAccess[page]
  if (!pageAccess || pageAccess.length === 0) return false
  
  return pageAccess.includes(action)
}

/**
 * Check if user can read a page
 */
export function canRead(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "READ", isAdmin)
}

/**
 * Check if user can create on a page
 */
export function canCreate(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "CREATE", isAdmin)
}

/**
 * Check if user can update on a page
 */
export function canUpdate(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "UPDATE", isAdmin)
}

/**
 * Check if user can delete on a page
 */
export function canDelete(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "DELETE", isAdmin)
}

/**
 * Check if user can export from a page
 */
export function canExport(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "EXPORT", isAdmin)
}

/**
 * Check if user can import to a page
 */
export function canImport(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): boolean {
  return hasPermission(accessControlMap, department, page, "IMPORT", isAdmin)
}

/**
 * Get all permissions for a page
 */
export function getPagePermissions(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  page: PageCode | string,
  isAdmin?: boolean
): PermissionAction[] {
  // Admins have all permissions
  if (isAdmin) {
    return ["READ", "CREATE", "UPDATE", "DELETE", "EXPORT", "IMPORT"]
  }
  
  if (!accessControlMap) return []
  
  const departmentAccess = accessControlMap[department]
  if (!departmentAccess) return []
  
  const pageAccess = departmentAccess[page]
  return pageAccess as PermissionAction[] || []
}

/**
 * Get all accessible pages in a department
 */
export function getAccessiblePages(
  accessControlMap: AccessControlMap | undefined,
  department: DepartmentCode | string,
  isAdmin?: boolean
): string[] {
  // Admins have access to all pages in all departments
  if (isAdmin) {
    // Return all possible pages for this department
    const allPages: Record<string, string[]> = {
      SALES: ["ENQUIRY", "RATE_CONFIRMATION", "CUSTOMER_KYC"],
      TRAFFIC: ["VEHICLE_RATE_SOURCING", "VEHICLE_ASSIGNMENT", "LOADING_MEMO"],
      OPERATIONS: ["DELIVERY_EPOD_VEHICLE_TRACKING", "GENERATE_LR", "ORIGINAL_POD"],
      FINANCE: ["VENDOR_ADVANCE", "VENDOR_BALANCE", "VENDOR_LEDGER", "CUSTOMER_LEDGER", "CUSTOMER_BILLING"],
      MASTER: ["VENDOR_MASTER", "CLIENT_GROUP_MASTER", "CLIENT_MASTER", "CLIENT_ORIGIN_MASTER", "VEHICLE_MASTER", "RATE_MASTER", "LOAD_UNLOAD_MASTER"],
      SUPPORT: ["TICKETS", "COMPLAINTS"],
    }
    
    return allPages[department] || []
  }
  
  if (!accessControlMap) return []
  
  const departmentAccess = accessControlMap[department]
  if (!departmentAccess) return []
  
  return Object.keys(departmentAccess).filter(
    (page) => departmentAccess[page] && departmentAccess[page].length > 0
  )
}
