# Permission Helpers - Usage Examples

This document shows how to use the stateless permission helpers throughout your application.

## 🎯 Basic Principle

**All permission checks are STATELESS** - you pass the `accessControlMap` to each function.
No Context, no global state, no re-render cascade.

## 📦 Import

```typescript
import { useSession } from "next-auth/react"
import {
  hasPageAccess,
  canRead,
  canCreate,
  canUpdate,
  canDelete,
  canExport,
  canImport,
  hasDepartmentAccess,
  getPagePermissions,
  getAccessiblePages,
  DepartmentCode,
  PageCode,
} from "@/lib/permissions"
```

## 🔐 Common Patterns

### 1️⃣ Hide/Show UI Elements

```typescript
"use client"

import { useSession } from "next-auth/react"
import { canCreate, DepartmentCode, PageCode } from "@/lib/permissions"

export function EnquiryPage() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  return (
    <div>
      <h1>Enquiries</h1>
      
      {/* Show "Create" button only if user has CREATE permission */}
      {canCreate(acm, DepartmentCode.SALES, PageCode.ENQUIRY) && (
        <button>Create New Enquiry</button>
      )}
    </div>
  )
}
```

### 2️⃣ Conditional Features

```typescript
export function EnquiryActions() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  return (
    <div className="flex gap-2">
      {canUpdate(acm, "SALES", "ENQUIRY") && (
        <Button>Edit</Button>
      )}
      
      {canDelete(acm, "SALES", "ENQUIRY") && (
        <Button variant="destructive">Delete</Button>
      )}
      
      {canExport(acm, "SALES", "ENQUIRY") && (
        <Button>Export</Button>
      )}
    </div>
  )
}
```

### 3️⃣ Form Submission Protection

```typescript
export function CreateEnquiryForm() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  const handleSubmit = async (data: FormData) => {
    // Client-side check (UX)
    if (!canCreate(acm, "SALES", "ENQUIRY")) {
      toast.error("You don't have permission to create enquiries")
      return
    }

    // Always validate on backend too!
    await createEnquiry(data)
  }

  // Hide entire form if no CREATE permission
  if (!canCreate(acm, "SALES", "ENQUIRY")) {
    return <div>You don't have permission to create enquiries</div>
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

### 4️⃣ Table Columns (Conditional Actions)

```typescript
export function EnquiryTable() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Title", accessor: "title" },
    // Show "Actions" column only if user can update or delete
    ...(canUpdate(acm, "SALES", "ENQUIRY") || canDelete(acm, "SALES", "ENQUIRY")
      ? [{
          header: "Actions",
          cell: (row) => (
            <>
              {canUpdate(acm, "SALES", "ENQUIRY") && <EditButton />}
              {canDelete(acm, "SALES", "ENQUIRY") && <DeleteButton />}
            </>
          ),
        }]
      : []),
  ]

  return <DataTable columns={columns} data={data} />
}
```

### 5️⃣ Check Multiple Permissions

```typescript
export function AdvancedActions() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  // Get all permissions for a page
  const permissions = getPagePermissions(acm, "SALES", "ENQUIRY")
  
  // Check if user has ANY write permission
  const hasWriteAccess = permissions.some((p) => 
    ["CREATE", "UPDATE", "DELETE"].includes(p)
  )

  return (
    <div>
      {hasWriteAccess ? (
        <AdminPanel />
      ) : (
        <ReadOnlyView />
      )}
    </div>
  )
}
```

### 6️⃣ Department-Level Checks

```typescript
export function Sidebar() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  return (
    <nav>
      {/* Show entire department section only if user has access */}
      {hasDepartmentAccess(acm, "SALES") && (
        <SidebarSection title="Sales">
          <SidebarLink href="/sales/enquiry">Enquiries</SidebarLink>
        </SidebarSection>
      )}
      
      {hasDepartmentAccess(acm, "FINANCE") && (
        <SidebarSection title="Finance">
          <SidebarLink href="/finance/vendor-advance">Vendor Advance</SidebarLink>
        </SidebarSection>
      )}
    </nav>
  )
}
```

### 7️⃣ Dynamic Navigation

```typescript
export function DynamicNav() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  // Get all accessible pages in SALES department
  const accessiblePages = getAccessiblePages(acm, "SALES")

  return (
    <nav>
      {accessiblePages.map((page) => (
        <NavLink key={page} to={`/sales/${page.toLowerCase()}`}>
          {page}
        </NavLink>
      ))}
    </nav>
  )
}
```

### 8️⃣ Early Return Pattern

```typescript
export function RestrictedComponent() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap

  // Early return if no access
  if (!hasPageAccess(acm, "SALES", "ENQUIRY")) {
    return <AccessDenied />
  }

  // Rest of your component
  return <div>Protected content</div>
}
```

## 🚀 Best Practices

### ✅ DO

```typescript
// ✅ Stateless, explicit, testable
const { data: session } = useSession()
if (canCreate(session?.user?.accessControlMap, "SALES", "ENQUIRY")) {
  // ...
}
```

### ❌ DON'T

```typescript
// ❌ Don't use Context (causes re-renders)
const { accessControlMap } = useAccessControl() // AVOID

// ❌ Don't hardcode permissions
if (user.role === "ADMIN") // WRONG

// ❌ Don't trust client-side checks alone
// Always validate on backend!
```

## 🔒 Security Reminder

**Frontend permissions = UX only**

- Hide/show UI elements
- Improve user experience
- Prevent confusion

**Backend permissions = Real security**

- Validate EVERY API request
- Check permissions in NestJS guards
- Never trust frontend

```typescript
// Frontend (UX)
if (!canCreate(acm, "SALES", "ENQUIRY")) {
  return null // Hide button
}

// Backend (SECURITY) - REQUIRED
@Post("/enquiry")
@UseGuards(PermissionGuard("SALES", "ENQUIRY", "CREATE"))
async createEnquiry() {
  // Protected endpoint
}
```

## 📊 Performance

These helpers are **extremely fast** because:

1. No Context re-renders
2. No global state
3. No subscriptions
4. Pure functions
5. Simple object lookups

Perfect for complex dashboards with 50+ components.

## 🧪 Testing

Easy to test because they're pure functions:

```typescript
import { canRead } from "@/lib/permissions"

test("canRead returns true when user has READ permission", () => {
  const mockACM = {
    SALES: {
      ENQUIRY: ["READ", "CREATE"],
    },
  }

  expect(canRead(mockACM, "SALES", "ENQUIRY")).toBe(true)
})
```

## 📝 Summary

| Use Case | Helper |
|----------|--------|
| Check page access | `hasPageAccess()` |
| Check specific action | `canRead()`, `canCreate()`, etc. |
| Check department | `hasDepartmentAccess()` |
| Get all permissions | `getPagePermissions()` |
| Get accessible pages | `getAccessiblePages()` |
| Filter cards | `filterCardsByAccess()` |

All helpers are stateless and work with `useSession()` from next-auth.
