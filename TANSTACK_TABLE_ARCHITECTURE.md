# 🏗️ TanStack Table Architecture - Column-Based Access Control

## 📋 Overview

A **fully-featured, reusable DataTable component** with:
- ✅ Column-based access control (backend controlled)
- ✅ Column search + Global search
- ✅ Multi-select rows
- ✅ Resizable columns
- ✅ Drag & drop columns (Excel-like)
- ✅ Hide/show columns
- ✅ Action menu (Edit, View, Delete, etc.)
- ✅ Pagination, sorting, filtering

---

## 🎯 Backend → Frontend Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   Backend (NestJS)                          │
│  - Checks user permissions                                  │
│  - Returns data + column config                            │
│  - Marks restricted columns as visible: false              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   API Response                              │
│  {                                                          │
│    data: [...],                                            │
│    columns: [                                              │
│      { id: "name", visible: true },                       │
│      { id: "email", visible: false }, // Hidden           │
│    ],                                                      │
│    permissions: { canCreate: true, ... }                  │
│  }                                                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Frontend (Next.js)                        │
│  - Receives column config from backend                     │
│  - Filters out invisible columns                           │
│  - Renders DataTable with accessible columns only          │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Backend API Response Structure

### Endpoint: `/api/enquiries`

```typescript
{
  // Data rows
  "data": [
    {
      "id": "ENQ001",
      "enquiry_no": "ENQ001",
      "client_name": "ABC Corp",
      "contact_person": "John Doe",
      "email": "john@abc.com",
      "phone": "+91 1234567890",
      "from_location": "Mumbai",
      "to_location": "Delhi",
      "status": "PENDING",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  
  // Column configuration (with access control)
  "columns": [
    {
      "id": "enquiry_no",
      "header": "Enquiry No",
      "accessorKey": "enquiry_no",
      "visible": true,           // ✅ User can see
      "sortable": true,
      "filterable": true,
      "width": 120,
      "type": "text"
    },
    {
      "id": "client_name",
      "header": "Client Name",
      "accessorKey": "client_name",
      "visible": true,           // ✅ User can see
      "sortable": true,
      "filterable": true,
      "width": 200,
      "type": "text"
    },
    {
      "id": "email",
      "header": "Email",
      "accessorKey": "email",
      "visible": false,          // ❌ HIDDEN - User cannot see
      "sortable": true,
      "filterable": true,
      "width": 200,
      "type": "text"
    },
    {
      "id": "phone",
      "header": "Phone",
      "accessorKey": "phone",
      "visible": true,           // ✅ User can see
      "sortable": true,
      "filterable": false,       // Cannot filter
      "width": 150,
      "type": "text"
    },
    {
      "id": "status",
      "header": "Status",
      "accessorKey": "status",
      "visible": true,
      "sortable": true,
      "filterable": true,
      "width": 120,
      "type": "select",
      "options": ["PENDING", "CONTRACTED", "ADHOC"]
    }
  ],
  
  // Row-level permissions
  "permissions": {
    "canCreate": true,
    "canUpdate": true,
    "canDelete": false,
    "canExport": true,
    "canImport": false
  },
  
  // Pagination metadata
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## 🎨 Frontend Component Structure

```
app/
├── (sites)/
│   └── (routes)/
│       └── (with-table)/
│           └── sales/
│               └── enquiry/
│                   └── page.tsx          // Uses DataTable
│
components/
├── data-table/
│   ├── data-table.tsx                    // Main table component
│   ├── data-table-toolbar.tsx            // Search, filters, actions
│   ├── data-table-column-header.tsx      // Sortable/filterable header
│   ├── data-table-row-actions.tsx        // Edit/Delete dropdown
│   ├── data-table-view-options.tsx       // Column visibility toggle
│   └── data-table-pagination.tsx         // Pagination controls
│
├── ui/
│   ├── table.tsx                         // Base table (shadcn)
│   ├── dropdown-menu.tsx                 // For actions
│   ├── input.tsx                         // For filters
│   └── ...
│
hooks/
├── use-data-table.ts                     // Table state management
└── use-column-access.ts                  // Column access control
│
lib/
└── table-utils.ts                        // Helper functions
```

---

## 🔐 Column Access Control Flow

### Backend (NestJS)

```typescript
// enquiry.controller.ts
@Get()
@UseGuards(PermissionGuard("SALES", "ENQUIRY", "READ"))
async getEnquiries(@Request() req) {
  const userId = req.user.id
  const userPermissions = req.user.accessControlMap
  
  // Get data
  const data = await this.enquiryService.findAll()
  
  // Get column config with access control
  const columns = this.getColumnsForUser(userId, userPermissions)
  
  return {
    data,
    columns,
    permissions: this.getPermissions(userPermissions)
  }
}

private getColumnsForUser(userId, permissions) {
  const allColumns = [
    { id: "enquiry_no", header: "Enquiry No", ... },
    { id: "client_name", header: "Client Name", ... },
    { id: "email", header: "Email", ... },
    { id: "phone", header: "Phone", ... },
  ]
  
  // Apply column-level restrictions
  return allColumns.map(col => ({
    ...col,
    visible: this.canViewColumn(userId, permissions, col.id)
  }))
}

private canViewColumn(userId, permissions, columnId) {
  // Check if user can view this column
  // Based on role, department, or specific column permissions
  
  // Example: Hide sensitive columns for certain roles
  const sensitiveColumns = ["email", "phone"]
  const userRole = permissions.role
  
  if (sensitiveColumns.includes(columnId) && userRole === "VIEWER") {
    return false
  }
  
  return true
}
```

### Frontend (Next.js)

```typescript
// page.tsx
export default async function EnquiryPage() {
  const session = await auth()
  
  // Fetch data with column config
  const response = await fetch("/api/enquiries", {
    headers: {
      Authorization: `Bearer ${session.accessToken}`
    }
  })
  
  const { data, columns, permissions } = await response.json()
  
  // Filter only visible columns
  const visibleColumns = columns.filter(col => col.visible)
  
  return (
    <DataTable
      data={data}
      columns={visibleColumns}      // Only accessible columns
      permissions={permissions}
    />
  )
}
```

---

## 🧩 Component Architecture

### 1. DataTable Component (Main)

```typescript
<DataTable
  data={data}
  columns={visibleColumns}
  permissions={permissions}
  onRowClick={handleRowClick}
  onEdit={handleEdit}
  onDelete={handleDelete}
  enableSelection
  enableColumnResizing
  enableColumnReordering
  enableColumnFilters
/>
```

**Props:**
- `data` - Table rows
- `columns` - Column config (from backend, already filtered)
- `permissions` - Row action permissions
- Event handlers for actions
- Feature flags (selection, resizing, etc.)

### 2. Column Configuration

```typescript
type ColumnConfig = {
  id: string                    // Unique ID
  header: string                // Display name
  accessorKey: string           // Data key
  visible: boolean              // Backend controlled
  sortable: boolean             // Can sort?
  filterable: boolean           // Can filter?
  width?: number                // Initial width
  type?: "text" | "select" | "date" | "number"
  options?: string[]            // For select type
  cell?: (row) => ReactNode     // Custom renderer
}
```

### 3. Feature Implementation

#### A. Column Resizing

```typescript
const table = useReactTable({
  columns,
  data,
  columnResizeMode: "onChange",
  enableColumnResizing: true,
  // ... other options
})
```

#### B. Column Reordering (Drag & Drop)

```typescript
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'

<DndContext onDragEnd={handleDragEnd}>
  <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
    <TableHeader>
      {/* Draggable column headers */}
    </TableHeader>
  </SortableContext>
</DndContext>
```

#### C. Column Visibility Toggle

```typescript
<DropdownMenu>
  <DropdownMenuTrigger>
    Show/Hide Columns
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    {table.getAllColumns().map((column) => (
      <DropdownMenuCheckboxItem
        key={column.id}
        checked={column.getIsVisible()}
        onCheckedChange={(value) => column.toggleVisibility(!!value)}
      >
        {column.columnDef.header}
      </DropdownMenuCheckboxItem>
    ))}
  </DropdownMenuContent>
</DropdownMenu>
```

#### D. Column Filters

```typescript
// Global filter
const [globalFilter, setGlobalFilter] = useState("")

// Column-specific filters
const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

const table = useReactTable({
  data,
  columns,
  state: {
    globalFilter,
    columnFilters,
  },
  onGlobalFilterChange: setGlobalFilter,
  onColumnFiltersChange: setColumnFilters,
  globalFilterFn: "includesString",
})
```

#### E. Row Selection

```typescript
const [rowSelection, setRowSelection] = useState({})

const table = useReactTable({
  columns,
  data,
  enableRowSelection: true,
  state: {
    rowSelection,
  },
  onRowSelectionChange: setRowSelection,
})

// Get selected rows
const selectedRows = table.getSelectedRowModel().rows
```

#### F. Action Column

```typescript
{
  id: "actions",
  cell: ({ row }) => {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {permissions.canUpdate && (
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              Edit
            </DropdownMenuItem>
          )}
          {permissions.canDelete && (
            <DropdownMenuItem onClick={() => onDelete(row.original)}>
              Delete
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => onView(row.original)}>
            View
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  },
}
```

---

## 🔒 Security Model

### Backend Security (REQUIRED)

```typescript
// Column-level access control
class ColumnAccessService {
  canViewColumn(user: User, column: string): boolean {
    // Check user's role/permissions
    const sensitiveColumns = ["email", "phone", "salary"]
    
    if (sensitiveColumns.includes(column)) {
      // Only admins and managers can see
      return ["ADMIN", "MANAGER"].includes(user.role)
    }
    
    return true
  }
  
  filterColumnsForUser(user: User, columns: Column[]): Column[] {
    return columns.map(col => ({
      ...col,
      visible: this.canViewColumn(user, col.id)
    }))
  }
}
```

### Frontend Security (UX Only)

```typescript
// Frontend receives already-filtered columns
// Hidden columns are NEVER sent to frontend
// Even in API response, hidden column data can be excluded

const visibleColumns = columns.filter(col => col.visible)
// Frontend only works with visible columns
```

---

## 📊 State Management

### Local State (useState)

```typescript
// Table state
const [data, setData] = useState([])
const [columns, setColumns] = useState([])
const [loading, setLoading] = useState(false)

// TanStack Table state
const [sorting, setSorting] = useState<SortingState>([])
const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
const [rowSelection, setRowSelection] = useState({})
const [columnOrder, setColumnOrder] = useState<string[]>([])
const [columnSizing, setColumnSizing] = useState({})
const [globalFilter, setGlobalFilter] = useState("")
```

### Persistence (localStorage)

```typescript
// Save user preferences
localStorage.setItem("table-column-order", JSON.stringify(columnOrder))
localStorage.setItem("table-column-sizing", JSON.stringify(columnSizing))
localStorage.setItem("table-column-visibility", JSON.stringify(columnVisibility))

// Restore on mount
useEffect(() => {
  const savedOrder = localStorage.getItem("table-column-order")
  if (savedOrder) setColumnOrder(JSON.parse(savedOrder))
}, [])
```

---

## 🎯 Complete Data Flow

```
User Action → Frontend → Backend → Database
     ↓
Frontend receives:
  - Data (filtered by permissions)
  - Columns (visible: true/false based on user)
  - Permissions (canCreate, canUpdate, etc.)
     ↓
Frontend filters columns:
  columns.filter(col => col.visible)
     ↓
Render DataTable:
  - Only visible columns shown
  - Hidden columns never rendered
  - Actions based on permissions
```

---

## 📝 Usage Example

```typescript
// page.tsx
import { DataTable } from "@/components/data-table/data-table"

export default async function EnquiryPage() {
  const session = await auth()
  const response = await fetch("/api/enquiries")
  const { data, columns, permissions } = await response.json()
  
  // Backend already filtered columns
  const visibleColumns = columns.filter(col => col.visible)
  
  return (
    <div>
      <DataTable
        data={data}
        columns={visibleColumns}
        permissions={permissions}
        enableSelection
        enableColumnResizing
        enableColumnReordering
        enableColumnFilters
        onEdit={(row) => console.log("Edit", row)}
        onDelete={(row) => console.log("Delete", row)}
      />
    </div>
  )
}
```

---

## ✅ Benefits

1. **Security First** - Columns hidden on backend, never sent to frontend
2. **Reusable** - One component, multiple tables
3. **Type Safe** - Full TypeScript support
4. **Performant** - Virtual scrolling, debounced filters
5. **User Friendly** - Excel-like experience
6. **Flexible** - Easy to customize per table
7. **Accessible** - ARIA labels, keyboard navigation

---

## 🚀 Features Summary

| Feature | Implementation | Controlled By |
|---------|---------------|---------------|
| **Column Visibility** | Backend + Frontend | Backend (visible flag) |
| **Column Resizing** | Frontend | User preference |
| **Column Reordering** | Frontend | User preference |
| **Column Filtering** | Frontend | User action |
| **Global Search** | Frontend | User action |
| **Row Selection** | Frontend | User action |
| **Sorting** | Frontend/Backend | User action |
| **Pagination** | Backend | User action |
| **Actions** | Frontend | Backend (permissions) |

---

**Next Steps: Implementation files with full code** 🎯
