# Client Group Master - Server-Side with React Query

## 📁 File Structure

```
frontend/src/
├── actions/
│   └── client-group/
│       └── get-client-groups.ts          # Server action with session auth
├── app/(sites)/(routes)/(card-only)/masters/client-group/
│   ├── page.tsx                          # Server component (async)
│   ├── columns.tsx                       # Column definitions
│   └── _components/
│       └── client-group-table.tsx        # Client component with React Query
```

## 🏗️ Architecture

### 1. **Server Component** (`page.tsx`)
- **Type**: Async Server Component
- **Purpose**: Initial data fetching on server + permission extraction
- **Auth**: Uses session from `auth()` helper
- **Benefits**: 
  - SEO-friendly
  - Fast initial load
  - No client-side token management
  - Dynamic permissions from session

```typescript
export default async function ClientGroupMasterPage() {
  const session = await auth()
  const result = await getClientGroups()
  
  // Extract permissions for CLIENT_GROUP_MASTER page
  const permissions = {
    canView: canRead(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canCreate: canCreate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canUpdate: canUpdate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canDelete: canDelete(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
    canExport: canExport(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
  }
  
  return <ClientGroupTable initialData={result.data} permissions={permissions} />
}
```

### 2. **Server Action** (`get-client-groups.ts`)
- **Type**: Server action with `'use server'` directive
- **Auth**: Gets token from session automatically
- **API Call**: Fetches from backend using session token
- **Error Handling**: Returns structured error response

```typescript
export async function getClientGroups() {
  const session = await auth()
  const response = await fetch(`${API_BASE_URL}/api/v1/client-group/display`, {
    headers: {
      'Authorization': `Bearer ${session.accessToken}`,
    },
  })
  return response.json()
}
```

### 3. **Client Component** (`client-group-table.tsx`)
- **Type**: Client component with `'use client'` directive
- **State Management**: React Query (`@tanstack/react-query`)
- **Features**:
  - Data caching (5 minutes stale time)
  - Automatic refetching
  - Loading states
  - Error handling with toasts
  - Column visibility filtering

```typescript
const { data, isLoading, refetch } = useQuery({
  queryKey: ['client-groups'],
  queryFn: getClientGroups,
  initialData: initialData,
  staleTime: 5 * 60 * 1000, // 5 minutes cache
})
```

## 🔐 Authentication & Permission Flow

### Authentication Flow
1. **Server Component** calls `getClientGroups()`
2. **Server Action** internally calls `auth()` to get session
3. **Session** contains `accessToken` (from Auth.js JWT)
4. **Token** is sent to backend API in Authorization header
5. **Backend** validates JWT and applies column visibility rules
6. **Response** is filtered based on `USER_COLUMN_VISIBILITY` table

### Permission Flow
1. **Server Component** calls `auth()` to get session
2. **Session** contains `accessControlMap` with user permissions
3. **Permission helpers** (`canCreate`, `canUpdate`, etc.) check permissions
4. **Permissions** are passed as props to client component
5. **DataTable** conditionally shows/hides buttons based on permissions

```typescript
// Example: accessControlMap structure in session
{
  "MASTER": {
    "CLIENT_GROUP_MASTER": ["READ", "CREATE", "UPDATE", "DELETE", "EXPORT"]
  },
  "SALES": {
    "ENQUIRY": ["READ", "CREATE"]
  }
}
```

```mermaid
sequenceDiagram
    participant Page as Server Component
    participant Action as Server Action
    participant Auth as Auth.js Session
    participant Backend as NestJS API
    participant DB as PostgreSQL
    
    Page->>Action: getClientGroups()
    Action->>Auth: auth()
    Auth-->>Action: { accessToken, userId }
    Action->>Backend: GET /client-group/display
    Note over Action,Backend: Authorization: Bearer <token>
    Backend->>DB: Check USER_COLUMN_VISIBILITY
    DB-->>Backend: Hidden columns for user
    Backend-->>Action: Filtered data
    Action-->>Page: ClientGroup[]
    Page->>Client: Render with React Query
```

## ⚡ React Query Benefits

### 1. **Automatic Caching**
```typescript
staleTime: 5 * 60 * 1000  // Data stays fresh for 5 minutes
```
- No repeated API calls for same data
- Instant navigation back to page

### 2. **Background Refetching**
```typescript
refetchOnWindowFocus: false  // Can be enabled for real-time sync
```

### 3. **Loading States**
```typescript
const { isLoading, error } = useQuery(...)
// Automatically shows skeleton loaders
```

### 4. **Error Handling**
```typescript
if (error && !isLoading) {
  toast.error(error.message)
}
```

### 5. **Manual Refetch**
```typescript
const handleRefresh = async () => {
  await refetch()
  toast.success("Data refreshed")
}
```

## 🔒 Dynamic Permissions System

### How Permissions Work

1. **Session contains `accessControlMap`** - Populated during login from backend
2. **Server component extracts permissions** - Using helper functions from `@/lib/permissions`
3. **Props passed to client component** - Permissions object with boolean flags
4. **DataTable respects permissions** - Conditionally renders action buttons

### Permission Helper Functions

```typescript
import { 
  canCreate,    // Check CREATE permission
  canUpdate,    // Check UPDATE permission
  canDelete,    // Check DELETE permission
  canExport,    // Check EXPORT permission
  canRead,      // Check READ permission
  DepartmentCode,
  PageCode 
} from "@/lib/permissions"

// Usage in server component
const permissions = {
  canView: canRead(
    session?.user?.accessControlMap, 
    DepartmentCode.MASTER,           // Department
    PageCode.CLIENT_GROUP_MASTER,    // Page
    session?.user?.isAdmin           // Admin override
  ),
  canCreate: canCreate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
  canUpdate: canUpdate(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
  canDelete: canDelete(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
  canExport: canExport(session?.user?.accessControlMap, DepartmentCode.MASTER, PageCode.CLIENT_GROUP_MASTER, session?.user?.isAdmin),
}
```

### Permission Examples

#### Admin User (All Permissions)
```typescript
{
  canView: true,
  canCreate: true,
  canUpdate: true,
  canDelete: true,
  canExport: true
}
// Toolbar shows: [+ Create] [Export] [Refresh]
// Row actions show: [View] [Edit] [Delete]
```

#### Manager (Read + Create + Update)
```typescript
{
  canView: true,
  canCreate: true,
  canUpdate: true,
  canDelete: false,
  canExport: false
}
// Toolbar shows: [+ Create] [Refresh] (no Export button)
// Row actions show: [View] [Edit] (no Delete button)
```

#### Viewer (Read Only)
```typescript
{
  canView: true,
  canCreate: false,
  canUpdate: false,
  canDelete: false,
  canExport: false
}
// Toolbar shows: [Refresh] (no Create or Export buttons)
// Row actions show: [View] (no Edit or Delete buttons)
```

### UI Behavior Based on Permissions

| Permission | UI Element | Behavior |
|-----------|-----------|----------|
| `canCreate: false` | Create button | Hidden |
| `canExport: false` | Export button | Hidden |
| `canUpdate: false` | Edit action | Hidden in row actions |
| `canDelete: false` | Delete action | Hidden in row actions |
| `canView: false` | Entire page | Redirect to 403 (should be handled at route level) |

## 🎯 Column Visibility (Dynamic)

The table automatically adapts to backend response:

```typescript
// Backend returns only visible columns for user
const visibleColumns = useMemo(() => {
  const dataKeys = Object.keys(data[0] || {})
  return clientGroupColumns.filter(col => 
    col.id === 'actions' || dataKeys.includes(col.accessorKey)
  )
}, [data])
```

**Example Scenarios:**

| User Type | Hidden Columns | Visible Columns |
|-----------|---------------|-----------------|
| Admin | None | All 9 columns |
| Manager | `id`, `is_active` | 7 columns |
| Viewer | `id`, `created_at`, `updated_at`, `is_active` | 5 columns |

## 🚀 Performance Optimizations

1. **Server-Side Initial Render**
   - No client-side API call on first load
   - Data streams directly from server

2. **React Query Cache**
   - Subsequent visits use cached data
   - No loading spinner for cached pages

3. **Selective Hydration**
   - Only table component is client-side
   - Page header and metadata are static

4. **Column Filtering**
   - Frontend doesn't render hidden columns
   - Reduces DOM nodes

## 🧪 Testing

### Test 1: Initial Load
```bash
# Backend should be running on :8000
cd frontend
yarn dev

# Navigate to: http://localhost:3000/masters/client-group
# Should see data immediately (no loading spinner if cached)
```

### Test 2: Column Visibility
```bash
# Login as different users to see different columns

# Admin user (9999999999)
# Should see: id, groupCode, groupName, status, is_active, created_at, updated_at, created_by, updated_by

# Restricted user (9999999994)  
# Should NOT see: created_at, updated_at
```

### Test 3: Refresh Functionality
```bash
# Click refresh button
# Should show "Fetching latest data..." toast
# Data updates without page reload
```

### Test 4: React Query Cache
```bash
# Navigate to client-group page
# Navigate away
# Come back within 5 minutes
# Should show data instantly (from cache)
```

## 📦 Dependencies Used

```json
{
  "@tanstack/react-query": "^5.90.20",
  "@tanstack/react-query-devtools": "^5.91.2",
  "next-auth": "^5.0.0-beta.17",
  "sonner": "^2.0.7"
}
```

## 🔧 Configuration

### Environment Variables
```env
# .env
API_URI="http://localhost:8000"
AUTH_SECRET="your-secret-key"
```

### React Query Config
```typescript
// src/providers/query-providers.tsx
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000  // 1 minute default
    }
  }
})
```

## 🆚 Comparison: Before vs After

| Feature | Before (Client-Side) | After (Server-Side + React Query) |
|---------|---------------------|----------------------------------|
| **Initial Load** | Client fetches from localStorage | Server fetches with session |
| **Security** | Token in localStorage (vulnerable) | Token in HTTP-only cookie |
| **Permissions** | Hardcoded `true` values | Dynamic from session `accessControlMap` |
| **Caching** | Manual useState | Automatic with React Query |
| **Loading State** | Manual useState | Automatic from useQuery |
| **Error Handling** | Manual try-catch | Automatic with error state |
| **Refetching** | Manual function call | Built-in refetch method |
| **SEO** | Not crawlable | Fully crawlable |
| **Performance** | Slower first render | Faster (streamed from server) |

## 🎨 UI Features

1. **Loading Skeleton** - Shows while fetching
2. **Toast Notifications** - Success/error feedback
3. **Refresh Button** - Manual data reload
4. **Column Resizing** - Drag to resize
5. **Column Reordering** - Drag to reorder
6. **Global Search** - Filter across all columns
7. **Pagination** - 10 rows per page
8. **Row Selection** - Multi-select with checkboxes

## 📝 Next Steps

1. ✅ Server-side rendering with session auth
2. ✅ React Query integration
3. ✅ Dynamic column visibility
4. ⏳ Create/Edit modal implementation
5. ⏳ Delete functionality with confirmation
6. ⏳ Bulk operations (multi-delete, export)
7. ⏳ Real-time updates (WebSocket/polling)

## 🐛 Troubleshooting

### Issue: "Unauthorized" error
**Solution**: Make sure you're logged in and session is valid
```typescript
// Check session in browser console
console.log(await fetch('/api/auth/session').then(r => r.json()))
```

### Issue: Data not updating after refresh
**Solution**: Clear React Query cache
```typescript
// Add to page
import { useQueryClient } from '@tanstack/react-query'
const queryClient = useQueryClient()
queryClient.invalidateQueries(['client-groups'])
```

### Issue: Column visibility not working
**Solution**: Check backend API response structure
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:8000/api/v1/client-group/display
```

## 📚 Related Documentation

- [COLUMN_ACCESS_IMPLEMENTATION_COMPLETE.md](../new-folder/COLUMN_ACCESS_IMPLEMENTATION_COMPLETE.md)
- [COLUMN_ACCESS_USAGE.md](../new-folder/COLUMN_ACCESS_USAGE.md)
- [React Query Docs](https://tanstack.com/query/latest)
- [Auth.js Docs](https://authjs.dev/)
