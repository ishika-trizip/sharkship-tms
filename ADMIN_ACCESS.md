# 👑 Admin Access Handling

## Overview

Admin users have **full access to everything** in the system, regardless of their `accessControlMap` being empty.

## Backend Response for Admin

```json
{
  "is_admin": true,
  "role": "ADMIN",
  "departments": [],
  "access_control_map": {}
}
```

Notice:
- ✅ `is_admin: true`
- ⚠️ `departments: []` (empty)
- ⚠️ `access_control_map: {}` (empty)

## How It Works

### 1️⃣ Permission Helpers

All permission helpers check `isAdmin` FIRST:

```typescript
import { canCreate, canRead, canUpdate } from "@/lib/permissions"

const { data: session } = useSession()
const acm = session?.user?.accessControlMap
const isAdmin = session?.user?.isAdmin

// If isAdmin = true, this ALWAYS returns true
canCreate(acm, "SALES", "ENQUIRY", isAdmin)  // ✅ true for admin
canRead(acm, "SALES", "ENQUIRY", isAdmin)    // ✅ true for admin
canUpdate(acm, "SALES", "ENQUIRY", isAdmin)  // ✅ true for admin
```

### 2️⃣ Card Filtering

Admins see **ALL cards**:

```typescript
// In layouts
const filteredCards = filterCardsByAccess(
  SALES_CARDS,
  "SALES",
  session?.user?.accessControlMap,
  session?.user?.isAdmin  // 👑 Admin = all cards
)

// If isAdmin = true
// filteredCards = ALL CARDS (no filtering)
```

### 3️⃣ Middleware Protection

Admins can access **ALL routes**:

```typescript
// src/middleware.ts

function hasRouteAccess(pathname, accessControlMap, isAdmin) {
  // 👑 Admins bypass all checks
  if (isAdmin) {
    return true
  }
  
  // ... rest of checks for normal users
}
```

### 4️⃣ Custom Hooks

Hooks automatically handle admin:

```typescript
const { canCreate, canUpdate, isAdmin } = usePermissions("SALES", "ENQUIRY")

// If user is admin:
// canCreate = true
// canUpdate = true
// isAdmin = true
```

---

## Implementation Details

### Permission Helper Logic

```typescript
export function canCreate(
  accessControlMap: AccessControlMap | undefined,
  department: string,
  page: string,
  isAdmin?: boolean
): boolean {
  // 👑 FIRST CHECK: Is user admin?
  if (isAdmin) return true
  
  // Normal user checks...
  if (!accessControlMap) return false
  // ... rest of logic
}
```

### All Helpers Support Admin

Every helper function accepts `isAdmin` as the **last optional parameter**:

```typescript
// Core helpers
hasPageAccess(acm, dept, page, isAdmin)
hasDepartmentAccess(acm, dept, isAdmin)

// Action helpers
canRead(acm, dept, page, isAdmin)
canCreate(acm, dept, page, isAdmin)
canUpdate(acm, dept, page, isAdmin)
canDelete(acm, dept, page, isAdmin)
canExport(acm, dept, page, isAdmin)
canImport(acm, dept, page, isAdmin)

// Advanced helpers
getPagePermissions(acm, dept, page, isAdmin)
getAccessiblePages(acm, dept, isAdmin)
```

---

## Usage Examples

### Example 1: Basic Check

```typescript
"use client"

import { useSession } from "next-auth/react"
import { canCreate } from "@/lib/permissions"

export function CreateButton() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  // Admin will always see the button
  if (!canCreate(acm, "SALES", "ENQUIRY", isAdmin)) {
    return null
  }

  return <button>Create Enquiry</button>
}
```

### Example 2: Using Hook

```typescript
import { usePermissions } from "@/hooks/use-permissions"

export function EnquiryPage() {
  const { canCreate, canUpdate, isAdmin } = usePermissions("SALES", "ENQUIRY")

  return (
    <div>
      {isAdmin && <span className="badge">Admin</span>}
      
      {/* Admin will always see these */}
      {canCreate && <CreateButton />}
      {canUpdate && <EditButton />}
    </div>
  )
}
```

### Example 3: Admin Badge

```typescript
export function UserBadge() {
  const { data: session } = useSession()
  
  if (session?.user?.isAdmin) {
    return (
      <span className="bg-yellow-500 text-white px-2 py-1 rounded">
        👑 Admin
      </span>
    )
  }
  
  return null
}
```

### Example 4: Conditional Admin Features

```typescript
export function AdvancedSettings() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.isAdmin

  if (!isAdmin) {
    return <div>Admin access required</div>
  }

  return (
    <div>
      <h2>Admin Settings</h2>
      {/* Admin-only features */}
    </div>
  )
}
```

---

## Complete Flow

### Normal User Login

```json
{
  "is_admin": false,
  "access_control_map": {
    "SALES": {
      "ENQUIRY": ["READ", "CREATE"],
      "RATE_CONFIRMATION": ["READ"]
    }
  }
}
```

**Result:**
- ✅ Can access: Enquiry (with READ, CREATE)
- ✅ Can access: Rate Confirmation (with READ only)
- ❌ Cannot access: Customer KYC (not in map)

### Admin Login

```json
{
  "is_admin": true,
  "access_control_map": {}
}
```

**Result:**
- ✅ Can access: **EVERYTHING**
- ✅ All permissions: READ, CREATE, UPDATE, DELETE, EXPORT, IMPORT
- ✅ All departments: SALES, TRAFFIC, OPERATIONS, FINANCE, MASTER, SUPPORT
- ✅ All pages in all departments

---

## Security Model

### Frontend (UX Layer)

```typescript
// Admin sees all buttons/features (UX)
if (isAdmin || canCreate(acm, "SALES", "ENQUIRY")) {
  return <CreateButton />
}
```

### Backend (Security Layer) - REQUIRED

```typescript
// NestJS Guard - MUST validate admin on backend
@Post("/enquiry")
@UseGuards(PermissionGuard("SALES", "ENQUIRY", "CREATE"))
async createEnquiry(@Body() dto: CreateEnquiryDto) {
  // Backend checks:
  // 1. Is user admin? → Allow
  // 2. Does user have CREATE permission? → Allow
  // 3. Otherwise → Deny (403)
  
  return this.enquiryService.create(dto)
}
```

**⚠️ CRITICAL:** Always validate admin status on the backend!

---

## Testing Admin Access

### Test 1: Admin Can Access Everything

```typescript
test("admin has access to all pages", () => {
  const acm = {} // Empty for admin
  const isAdmin = true

  expect(canRead(acm, "SALES", "ENQUIRY", isAdmin)).toBe(true)
  expect(canCreate(acm, "SALES", "ENQUIRY", isAdmin)).toBe(true)
  expect(canUpdate(acm, "SALES", "ENQUIRY", isAdmin)).toBe(true)
  expect(canDelete(acm, "SALES", "ENQUIRY", isAdmin)).toBe(true)
})
```

### Test 2: Admin Sees All Cards

```typescript
test("admin sees all cards", () => {
  const cards = [
    { key: "1", title: "Card 1", accessKey: "ENQUIRY" },
    { key: "2", title: "Card 2", accessKey: "RATE_CONFIRMATION" },
    { key: "3", title: "Card 3", accessKey: "CUSTOMER_KYC" },
  ]
  
  const filtered = filterCardsByAccess(cards, "SALES", {}, true)
  
  expect(filtered).toHaveLength(3) // All cards
})
```

### Test 3: Normal User Filtered

```typescript
test("normal user sees filtered cards", () => {
  const cards = [
    { key: "1", title: "Card 1", accessKey: "ENQUIRY" },
    { key: "2", title: "Card 2", accessKey: "RATE_CONFIRMATION" },
    { key: "3", title: "Card 3", accessKey: "CUSTOMER_KYC" },
  ]
  
  const acm = {
    SALES: {
      ENQUIRY: ["READ"],
      // No RATE_CONFIRMATION, no CUSTOMER_KYC
    }
  }
  
  const filtered = filterCardsByAccess(cards, "SALES", acm, false)
  
  expect(filtered).toHaveLength(1) // Only ENQUIRY
})
```

---

## Summary

### ✅ Admin Privileges

| Feature | Admin | Normal User |
|---------|-------|-------------|
| **Card Filtering** | ✅ All cards | ⚠️ Filtered by ACM |
| **Route Access** | ✅ All routes | ⚠️ Based on ACM |
| **Permissions** | ✅ All actions | ⚠️ Based on ACM |
| **Department Access** | ✅ All departments | ⚠️ Based on ACM |

### 🎯 Key Points

1. **Admin check is ALWAYS first** - Before any other permission logic
2. **Empty ACM for admin is OK** - Admin doesn't need explicit permissions
3. **isAdmin is optional parameter** - Defaults to `false` if not provided
4. **All helpers support admin** - Every permission function checks admin
5. **Backend must validate** - Frontend admin check is UX only, not security

---

**👑 Admin users have complete access to the entire system!**
