# 🖥️ Server vs Client Components Guide

## Next.js 16 + Auth.js Best Practices

---

## 📋 Quick Reference

| Component Type | Use `auth()` | Use `useSession()` | Directive |
|---------------|--------------|-------------------|-----------|
| **Layouts** | ✅ Yes (Server) | ❌ No | None (default server) |
| **Pages** | ✅ Yes (Server) | ❌ No | None (default server) |
| **Interactive UI** | ❌ No | ✅ Yes (Client) | `"use client"` |
| **Forms** | ❌ No | ✅ Yes (Client) | `"use client"` |
| **Buttons with state** | ❌ No | ✅ Yes (Client) | `"use client"` |

---

## ✅ Current Implementation (CORRECT)

### Server Components (Default in Next.js 16)

#### 1. Layouts (Server Components)

```typescript
// ✅ CORRECT - Server Component
import { auth } from "auth"

export default async function SalesLayout({ children }) {
  // Fetch session on server
  const session = await auth()
  
  // Filter cards on server
  const filteredCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )

  return (
    <div>
      <SectionCards cards={filteredCards} /> {/* Client component */}
      {children}
    </div>
  )
}
```

**Benefits:**
- ✅ Runs on server (faster initial load)
- ✅ No hydration
- ✅ SEO friendly
- ✅ Smaller client bundle
- ✅ Direct database access (if needed)
- ✅ Secure - session checked on server

#### 2. Pages (Server Components)

```typescript
// ✅ CORRECT - Server Component
import { auth } from "auth"

export default async function EnquiryPage() {
  const session = await auth()
  
  // Can do server-side data fetching
  const data = await fetchEnquiries()
  
  return (
    <div>
      <EnquiryTable data={data} /> {/* Client component */}
    </div>
  )
}
```

---

### Client Components (When Needed)

#### 1. Interactive UI Components

```typescript
// ✅ CORRECT - Client Component (has interactivity)
"use client"

import { usePathname } from "next/navigation"

export function SectionCards({ cards }) {
  const pathname = usePathname() // Client-side hook
  
  return (
    <div>
      {cards.map(card => (
        <Card active={pathname === card.href} />
      ))}
    </div>
  )
}
```

#### 2. Forms with State

```typescript
// ✅ CORRECT - Client Component (has state)
"use client"

import { useState } from "react"

export function CreateEnquiryForm() {
  const [formData, setFormData] = useState({})
  
  return <form onSubmit={handleSubmit}>...</form>
}
```

#### 3. Permission Checks in Interactive Components

```typescript
// ✅ CORRECT - Client Component (uses hooks)
"use client"

import { useSession } from "next-auth/react"
import { canCreate } from "@/lib/permissions"

export function CreateButton() {
  const { data: session } = useSession()
  const acm = session?.user?.accessControlMap
  const isAdmin = session?.user?.isAdmin

  if (!canCreate(acm, "SALES", "ENQUIRY", isAdmin)) {
    return null
  }

  return <button onClick={handleCreate}>Create</button>
}
```

---

## ❌ What We Fixed (Was Wrong)

### Before (Incorrect)

```typescript
// ❌ WRONG - Layout as Client Component
"use client"

import { useSession } from "next-auth/react"

export default function SalesLayout({ children }) {
  const { data: session } = useSession() // Client-side hook
  
  const filteredCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )

  return <div>...</div>
}
```

**Problems:**
- ❌ Unnecessary client-side rendering
- ❌ Loses SSR benefits
- ❌ Larger client bundle
- ❌ Slower initial load
- ❌ No streaming
- ❌ Makes all children client components

### After (Correct)

```typescript
// ✅ CORRECT - Layout as Server Component
import { auth } from "auth"

export default async function SalesLayout({ children }) {
  const session = await auth() // Server-side fetch
  
  const filteredCards = filterCardsByAccess(
    SALES_CARDS,
    "SALES",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )

  return <div>...</div>
}
```

**Benefits:**
- ✅ Server-side rendering
- ✅ Faster initial load
- ✅ Smaller client bundle
- ✅ SEO optimized
- ✅ Children can still be client components

---

## 🎯 Decision Tree

```
Do you need interactivity? (useState, useEffect, onClick, etc.)
│
├─ YES → Use Client Component ("use client")
│        - Use useSession() for auth
│        - Use permission helpers with session data
│
└─ NO → Use Server Component (default)
         - Use auth() for auth
         - Use permission helpers with session data
         - Can pass filtered data to client components
```

---

## 📊 Component Architecture

```
┌─────────────────────────────────────────────────┐
│          Layout (Server Component)              │
│  - Fetches session with auth()                  │
│  - Filters cards on server                      │
│  - Passes filtered data to client components    │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│       SectionCards (Client Component)           │
│  - Receives filtered cards as props             │
│  - Handles interactivity (pathname, clicks)     │
│  - Uses client-side hooks                       │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│          Page (Server Component)                │
│  - Fetches data on server                       │
│  - Can use auth() if needed                     │
│  - Passes data to client components             │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│      DataTable (Client Component)               │
│  - Receives data as props                       │
│  - Handles sorting, filtering, pagination       │
│  - Interactive features                         │
└─────────────────────────────────────────────────┘
```

---

## 🔐 Auth Pattern

### Server Components

```typescript
import { auth } from "auth"

export default async function ServerComponent() {
  // ✅ Use auth() on server
  const session = await auth()
  
  return (
    <div>
      <p>User: {session?.user?.name}</p>
    </div>
  )
}
```

### Client Components

```typescript
"use client"

import { useSession } from "next-auth/react"

export function ClientComponent() {
  // ✅ Use useSession() on client
  const { data: session } = useSession()
  
  return (
    <div>
      <p>User: {session?.user?.name}</p>
    </div>
  )
}
```

---

## 📝 Permission Helpers Usage

### Server Components (Recommended)

```typescript
import { auth } from "auth"
import { filterCardsByAccess } from "@/lib/access-control-utils"

export default async function Layout() {
  const session = await auth()
  
  // Use pure functions with session data
  const cards = filterCardsByAccess(
    ALL_CARDS,
    "SALES",
    session?.user?.accessControlMap,
    session?.user?.isAdmin
  )
  
  return <div>{/* Use filtered cards */}</div>
}
```

### Client Components (When Needed)

```typescript
"use client"

import { useSession } from "next-auth/react"
import { canCreate } from "@/lib/permissions"

export function InteractiveButton() {
  const { data: session } = useSession()
  
  // Use pure functions with session data
  const hasAccess = canCreate(
    session?.user?.accessControlMap,
    "SALES",
    "ENQUIRY",
    session?.user?.isAdmin
  )
  
  return hasAccess ? <button>Create</button> : null
}
```

---

## 🚀 Performance Benefits

### Server Components

| Feature | Server | Client |
|---------|--------|--------|
| **Initial Load** | ✅ Fast | ⚠️ Slower |
| **JS Bundle** | ✅ Small | ❌ Large |
| **Hydration** | ✅ None | ❌ Required |
| **SEO** | ✅ Perfect | ⚠️ Limited |
| **Data Fetching** | ✅ Direct | ❌ API needed |
| **Streaming** | ✅ Yes | ❌ No |

---

## ✅ Current Architecture Summary

### Files Now Using Server Components

- ✅ `app/(sites)/(routes)/(with-table)/sales/layout.tsx`
- ✅ `app/(sites)/(routes)/(with-table)/traffic/layout.tsx`
- ✅ `app/(sites)/(routes)/(with-table)/operations/layout.tsx`
- ✅ `app/(sites)/(routes)/(with-table)/finance/layout.tsx`
- ✅ `app/(sites)/(routes)/(card-only)/masters/page.tsx`

### Files Using Client Components (Correct)

- ✅ `components/common/section-cards.tsx` (uses `usePathname()`)
- ✅ `components/common/master-section-cards.tsx` (uses `usePathname()`)
- ✅ `app/403/page.tsx` (uses `useRouter()`)
- ✅ `components/app-sidebar.tsx` (interactive)
- ✅ Any forms, buttons, interactive UI

---

## 🎯 Best Practices

### ✅ DO

```typescript
// ✅ Server Component for layouts
export default async function Layout() {
  const session = await auth()
  return <div>...</div>
}

// ✅ Client Component for interactivity
"use client"
export function Button() {
  return <button onClick={...}>Click</button>
}

// ✅ Pass data from server to client
export default async function Page() {
  const data = await fetchData()
  return <ClientTable data={data} />
}
```

### ❌ DON'T

```typescript
// ❌ Don't make layout client unnecessarily
"use client"
export default function Layout() {
  const { data: session } = useSession()
  return <div>...</div>
}

// ❌ Don't use auth() in client component
"use client"
export default async function ClientComp() {
  const session = await auth() // ERROR!
  return <div>...</div>
}
```

---

## 📚 Summary

| Pattern | Correct Usage |
|---------|---------------|
| **Layouts** | Server Component + `auth()` |
| **Pages** | Server Component + `auth()` (unless interactive) |
| **UI Components** | Client Component + `useSession()` (if interactive) |
| **Permission Checks** | Server: `auth()` + helpers<br>Client: `useSession()` + helpers |
| **Data Fetching** | Server: Direct DB access<br>Client: Fetch from API |

---

**🎉 Your app now follows Next.js 16 best practices!**

- ✅ Server Components by default
- ✅ Client Components only when needed
- ✅ Optimal performance
- ✅ SEO friendly
- ✅ Smaller bundle size
