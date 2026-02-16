# 🔐 Permissions Architecture - Enterprise Grade

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture Layers](#architecture-layers)
3. [Why No Context?](#why-no-context)
4. [Implementation Details](#implementation-details)
5. [Usage Patterns](#usage-patterns)
6. [Security Model](#security-model)
7. [Performance](#performance)
8. [Testing](#testing)

---

## Overview

This is an **enterprise-grade, stateless permission system** built for Next.js + Auth.js + NestJS stack.

### ✅ Key Principles

1. **Backend is Source of Truth** - All permissions come from NestJS
2. **Stateless Frontend** - No Context, pure functions only
3. **Performance First** - No re-render cascades
4. **Type Safe** - Full TypeScript support with enums
5. **Testable** - Pure functions, easy to test
6. **Middleware Protection** - Routes are guarded before render

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      🏢 Backend (NestJS)                    │
│                  ✓ Source of Truth                          │
│                  ✓ Permission Matrix                        │
│                  ✓ Guards on Every Endpoint                 │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    🔑 Auth.js (Session)                     │
│                  ✓ Attaches accessControlMap to JWT         │
│                  ✓ Single fetch on login                    │
│                  ✓ No extra API calls                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   🛡️ Middleware (Route Guard)               │
│                  ✓ Checks before page renders               │
│                  ✓ Redirects to 403 if unauthorized         │
│                  ✓ No flash of unauthorized content         │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   🎨 Frontend (Next.js)                     │
│                  ✓ Stateless permission helpers             │
│                  ✓ useSession() for data                    │
│                  ✓ Hide/show UI elements                    │
│                  ✓ No Context, no re-renders                │
└─────────────────────────────────────────────────────────────┘
```

---

## Why No Context?

### ❌ Context Problems

```typescript
// ❌ OLD APPROACH (Context)
const { accessControlMap } = useAccessControl()

// Problems:
// 1. All consuming components re-render when ACM changes
// 2. Can't use in Server Components
// 3. Can't gate routes early (before render)
// 4. Mixes responsibilities (auth + permissions)
// 5. Complex state management
```

### ✅ Stateless Benefits

```typescript
// ✅ NEW APPROACH (Stateless)
const { data: session } = useSession()
const acm = session?.user?.accessControlMap

if (canCreate(acm, "SALES", "ENQUIRY")) {
  // ...
}

// Benefits:
// ✓ No re-render cascade
// ✓ Works everywhere
// ✓ Easy to test
// ✓ Explicit, clear logic
// ✓ Better performance
```

---

## Implementation Details

### 1️⃣ Permission Helpers (`lib/permissions.ts`)

**Stateless, pure functions** that check permissions:

```typescript
// Core helpers
hasPageAccess(acm, department, page)      // Has any permission?
hasDepartmentAccess(acm, department)      // Has access to department?

// Action-specific helpers
canRead(acm, department, page)            // Can read?
canCreate(acm, department, page)          // Can create?
canUpdate(acm, department, page)          // Can update?
canDelete(acm, department, page)          // Can delete?
canExport(acm, department, page)          // Can export?
canImport(acm, department, page)          // Can import?

// Advanced helpers
getPagePermissions(acm, department, page) // Get all permissions
getAccessiblePages(acm, department)       // Get all accessible pages
```

### 2️⃣ Card Filtering (`lib/access-control-utils.ts`)

```typescript
// Filters cards based on user's permissions
filterCardsByAccess(cards, department, accessControlMap)
```

### 3️⃣ Middleware (`src/middleware.ts`)

**Route-level protection** - runs BEFORE page loads:

```typescript
// Checks if user can access route
// Redirects to /403 if unauthorized
// No flash of unauthorized UI
```

### 4️⃣ Custom Hooks (`hooks/use-permissions.ts`)

**Optional convenience hooks** (still stateless under the hood):

```typescript
const { canCreate, canUpdate, hasAccess } = usePermissions("SALES", "ENQUIRY")
```

---

## Usage Patterns

### Pattern 1: Hide/Show Buttons

```typescript
"use client"

import { useSession } from "next-auth/react"
import { canCreate } from "@/lib/permissions"

export function EnquiryPage() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  return (
    <div>
      {canCreate(acm, "SALES", "ENQUIRY") && (
        <Button>Create Enquiry</Button>
      )}
    </div>
  )
}
```

### Pattern 2: Conditional Features

```typescript
export function EnquiryActions() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  return (
    <>
      {canUpdate(acm, "SALES", "ENQUIRY") && <EditButton />}
      {canDelete(acm, "SALES", "ENQUIRY") && <DeleteButton />}
      {canExport(acm, "SALES", "ENQUIRY") && <ExportButton />}
    </>
  )
}
```

### Pattern 3: Using Custom Hook

```typescript
import { usePermissions } from "@/hooks/use-permissions"

export function EnquiryPage() {
  const { canCreate, canUpdate, hasAccess } = usePermissions("SALES", "ENQUIRY")

  if (!hasAccess) {
    return <AccessDenied />
  }

  return (
    <div>
      {canCreate && <CreateButton />}
      {canUpdate && <EditButton />}
    </div>
  )
}
```

### Pattern 4: Filter Cards (Automatic)

```typescript
// Cards are automatically filtered in layouts
export default function SalesLayout({ children }) {
  const { data: session } = useSession()
  
  const filteredCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
    session?.user?.accessControlMap
  )

  return (
    <div>
      <SectionCards cards={filteredCards} />
      {children}
    </div>
  )
}
```

---

## Security Model

### 🔴 CRITICAL: Frontend ≠ Security

```
Frontend permissions = UX only (hide/show buttons)
Backend permissions = REAL security (protect data)
```

### Frontend (UX Layer)

```typescript
// ✅ Good for UX
if (!canCreate(acm, "SALES", "ENQUIRY")) {
  return null // Hide create button
}
```

### Backend (Security Layer) - REQUIRED

```typescript
// NestJS Guard (REQUIRED for security)
@Post("/enquiry")
@UseGuards(PermissionGuard("SALES", "ENQUIRY", "CREATE"))
async createEnquiry(@Body() dto: CreateEnquiryDto) {
  // Only called if user has permission
  return this.enquiryService.create(dto)
}
```

### ⚠️ ALWAYS validate on backend

**Never trust frontend for security decisions!**

---

## Performance

### Why Stateless is Faster

| Approach | Re-renders | State Updates | Subscriptions |
|----------|------------|---------------|---------------|
| Context | ❌ Many | ❌ Global | ❌ Yes |
| Stateless | ✅ Minimal | ✅ None | ✅ No |

### Performance Benefits

1. **No Context Re-renders** - Components only re-render when their own props/state changes
2. **No Global State** - No Redux, no Zustand, just session data
3. **Memoization** - Custom hooks use `useMemo` for performance
4. **Pure Functions** - Fast object lookups, no side effects

Perfect for **complex dashboards with 50+ components**.

---

## Testing

### Unit Tests (Pure Functions)

```typescript
import { canRead } from "@/lib/permissions"

describe("canRead", () => {
  it("returns true when user has READ permission", () => {
    const acm = {
      SALES: {
        ENQUIRY: ["READ", "CREATE"],
      },
    }

    expect(canRead(acm, "SALES", "ENQUIRY")).toBe(true)
  })

  it("returns false when user has no READ permission", () => {
    const acm = {
      SALES: {
        ENQUIRY: ["CREATE"],
      },
    }

    expect(canRead(acm, "SALES", "ENQUIRY")).toBe(false)
  })
})
```

### Integration Tests (Hooks)

```typescript
import { renderHook } from "@testing-library/react"
import { usePermissions } from "@/hooks/use-permissions"

it("returns correct permissions", () => {
  const { result } = renderHook(() => usePermissions("SALES", "ENQUIRY"))
  
  expect(result.current.canRead).toBe(true)
  expect(result.current.canCreate).toBe(true)
})
```

---

## File Structure

```
frontend/
├── src/
│   ├── lib/
│   │   ├── permissions.ts              # ✅ Core permission helpers
│   │   ├── access-control-utils.ts     # ✅ Card filtering
│   │   └── permissions-examples.md     # 📚 Usage examples
│   ├── hooks/
│   │   └── use-permissions.ts          # ✅ Custom hooks (optional)
│   ├── middleware.ts                   # ✅ Route protection
│   ├── app/
│   │   ├── 403/
│   │   │   └── page.tsx                # ✅ Forbidden page
│   │   └── (sites)/
│   │       └── (routes)/
│   │           └── (with-table)/
│   │               ├── sales/
│   │               │   └── layout.tsx  # ✅ Filters cards
│   │               ├── traffic/
│   │               │   └── layout.tsx  # ✅ Filters cards
│   │               └── ...
│   └── config/
│       ├── sales.config.ts             # ✅ Cards with accessKey
│       ├── traffic.config.ts           # ✅ Cards with accessKey
│       └── ...
└── PERMISSIONS_ARCHITECTURE.md         # 📚 This file
```

---

## Summary

### ✅ What We've Built

1. **Stateless Permission Helpers** - Pure functions, no Context
2. **Middleware Protection** - Route guards before render
3. **Card Filtering** - Automatic based on permissions
4. **Custom Hooks** - Optional convenience layer
5. **Type Safety** - Full TypeScript with enums
6. **403 Page** - Clean error handling
7. **Documentation** - Complete examples

### 🎯 Best For

- ✅ Enterprise dashboards
- ✅ RBAC-heavy systems
- ✅ Complex permission matrices
- ✅ Performance-critical apps
- ✅ Large teams (clear, testable code)

### 🚀 Next Steps

1. Add backend permission guards in NestJS
2. Add API error handling (401/403)
3. Add permission audit logging
4. Add role management UI
5. Add permission testing suite

---

## Quick Reference

```typescript
// Get session
const { data: session } = useSession()
const acm = session?.user?.accessControlMap

// Check permissions
canRead(acm, "SALES", "ENQUIRY")        // Basic check
canCreate(acm, "SALES", "ENQUIRY")      // Action check
hasPageAccess(acm, "SALES", "ENQUIRY")  // Any access?

// Or use hook
const { canCreate, canUpdate } = usePermissions("SALES", "ENQUIRY")

// Filter cards
const filtered = filterCardsByAccess(SALES_CARDS, "SALES", acm)
```

---

**Built with ❤️ for enterprise-grade applications**
