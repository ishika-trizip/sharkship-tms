# 📖 DataTable Usage Example

Complete example showing how to use the DataTable component with backend column access control.

---

## 🎯 Complete Implementation Example

### 1. Backend API Response (NestJS)

```typescript
// enquiry.controller.ts
@Get()
@UseGuards(PermissionGuard("SALES", "ENQUIRY", "READ"))
async getEnquiries(@Request() req) {
  const user = req.user
  
  // Get data
  const data = await this.enquiryService.findAll()
  
  // Define all possible columns
  const allColumns: ColumnConfig[] = [
    {
      id: "enquiry_no",
      header: "Enquiry No",
      accessorKey: "enquiry_no",
      visible: true,
      sortable: true,
      filterable: true,
      width: 120,
      type: "text"
    },
    {
      id: "client_name",
      header: "Client Name",
      accessorKey: "client_name",
      visible: true,
      sortable: true,
      filterable: true,
      width: 200,
      type: "text"
    },
    {
      id: "email",
      header: "Email",
      accessorKey: "email",
      visible: this.canViewColumn(user, "email"), // ← Backend controls
      sortable: true,
      filterable: true,
      width: 200,
      type: "text"
    },
    {
      id: "phone",
      header: "Phone",
      accessorKey: "phone",
      visible: this.canViewColumn(user, "phone"), // ← Backend controls
      sortable: true,
      filterable: false,
      width: 150,
      type: "text"
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      visible: true,
      sortable: true,
      filterable: true,
      width: 120,
      type: "select",
      options: ["PENDING", "CONTRACTED", "ADHOC"]
    },
    {
      id: "created_at",
      header: "Created At",
      accessorKey: "created_at",
      visible: true,
      sortable: true,
      filterable: false,
      width: 150,
      type: "date"
    }
  ]
  
  return {
    data,
    columns: allColumns, // Includes visible flags
    permissions: {
      canCreate: this.can(user, "CREATE"),
      canUpdate: this.can(user, "UPDATE"),
      canDelete: this.can(user, "DELETE"),
      canExport: this.can(user, "EXPORT")
    }
  }
}

private canViewColumn(user: User, columnId: string): boolean {
  // Example: Hide sensitive columns for certain roles
  const sensitiveColumns = ["email", "phone"]
  
  if (sensitiveColumns.includes(columnId)) {
    return ["ADMIN", "MANAGER"].includes(user.role)
  }
  
  return true
}
```

---

### 2. Frontend Page Component (Next.js)

```typescript
// app/(sites)/(routes)/(with-table)/sales/enquiry/page.tsx
import { DataTable } from "@/components/data-table/data-table"
import { createColumnsFromConfig } from "@/lib/table-utils"
import { auth } from "auth"
import { redirect } from "next/navigation"

// Type for enquiry data
type Enquiry = {
  id: string
  enquiry_no: string
  client_name: string
  email: string
  phone: string
  from_location: string
  to_location: string
  status: "PENDING" | "CONTRACTED" | "ADHOC"
  created_at: string
}

export default async function EnquiryPage() {
  // Get session
  const session = await auth()
  if (!session) redirect("/sign-in")
  
  // Fetch data with column config
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enquiries`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`
    },
    cache: "no-store" // or 'revalidate' with ISR
  })
  
  if (!response.ok) {
    throw new Error("Failed to fetch enquiries")
  }
  
  const { data, columns: columnConfigs, permissions } = await response.json()
  
  // Convert backend column config to TanStack columns
  // This automatically filters invisible columns
  const columns = createColumnsFromConfig<Enquiry>(columnConfigs, {
    onEdit: async (row) => {
      "use server"
      // Edit logic
    },
    onDelete: async (row) => {
      "use server"
      // Delete logic
    },
    onView: async (row) => {
      "use server"
      // View logic
    },
    permissions,
  })
  
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Enquiries</h1>
        <p className="text-muted-foreground">Manage your enquiries</p>
      </div>
      
      <DataTable
        data={data}
        columns={columns}
        permissions={permissions}
        enableSelection
        enableColumnResizing
        enableColumnReordering
        enableColumnFilters
        enableGlobalFilter
        enablePagination
        pageSize={10}
        onRefresh={() => window.location.reload()}
        onCreate={() => console.log("Create new")}
        onExport={() => exportToCSV(data, columnConfigs, "enquiries.csv")}
      />
    </div>
  )
}
```

---

### 3. Client Component with Dialogs (Optional)

If you need client-side interactions (dialogs, etc.):

```typescript
// app/(sites)/(routes)/(with-table)/sales/enquiry/page.tsx
import { EnquiryTable } from "./enquiry-table"

export default async function EnquiryPage() {
  const session = await auth()
  const { data, columns, permissions } = await fetchData(session)
  
  return (
    <EnquiryTable
      data={data}
      columns={columns}
      permissions={permissions}
    />
  )
}
```

```typescript
// app/(sites)/(routes)/(with-table)/sales/enquiry/enquiry-table.tsx
"use client"

import { useState } from "react"
import { DataTable } from "@/components/data-table/data-table"
import { createColumnsFromConfig } from "@/lib/table-utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function EnquiryTable({ data, columns: columnConfigs, permissions }) {
  const [selectedRow, setSelectedRow] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"edit" | "view" | "create">("view")
  
  const columns = createColumnsFromConfig(columnConfigs, {
    onEdit: (row) => {
      setSelectedRow(row)
      setDialogMode("edit")
      setDialogOpen(true)
    },
    onDelete: async (row) => {
      if (confirm("Are you sure?")) {
        await deleteEnquiry(row.id)
      }
    },
    onView: (row) => {
      setSelectedRow(row)
      setDialogMode("view")
      setDialogOpen(true)
    },
    permissions,
    customActions: [
      {
        label: "Duplicate",
        icon: <Copy className="h-4 w-4" />,
        onClick: (row) => console.log("Duplicate", row),
      },
    ],
  })
  
  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        permissions={permissions}
        enableSelection
        enableColumnResizing
        enableColumnReordering
        onCreate={() => {
          setSelectedRow(null)
          setDialogMode("create")
          setDialogOpen(true)
        }}
      />
      
      {/* Edit/View Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "create" ? "Create" : dialogMode === "edit" ? "Edit" : "View"} Enquiry
            </DialogTitle>
          </DialogHeader>
          {/* Your form here */}
        </DialogContent>
      </Dialog>
    </>
  )
}
```

---

### 4. Custom Column Renderer

```typescript
// Custom cell renderer example
const columns = createColumnsFromConfig(columnConfigs, {
  // ...other options
})

// Override specific column
columns[2] = {
  ...columns[2],
  cell: ({ row }) => {
    const status = row.getValue("status")
    return (
      <Badge 
        variant={
          status === "CONTRACTED" ? "default" :
          status === "PENDING" ? "secondary" :
          "destructive"
        }
      >
        {status}
      </Badge>
    )
  }
}
```

---

### 5. API Helper Functions

```typescript
// lib/api/enquiry.ts
export async function fetchEnquiries(token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enquiries`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })
  
  if (!response.ok) throw new Error("Failed to fetch")
  return response.json()
}

export async function deleteEnquiry(id: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enquiries/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  
  if (!response.ok) throw new Error("Failed to delete")
  return response.json()
}
```

---

## 🎯 Key Points

### Column Access Control

1. **Backend decides visibility:**
   ```typescript
   visible: this.canViewColumn(user, "email")
   ```

2. **Frontend respects decision:**
   ```typescript
   const visibleColumns = columns.filter(col => col.visible)
   ```

3. **Hidden columns NEVER rendered:**
   - Not in table
   - Not in column toggle
   - Not in export

### Feature Flags

Enable/disable features as needed:

```typescript
<DataTable
  enableSelection={true}           // Row checkboxes
  enableColumnResizing={true}      // Drag column borders
  enableColumnReordering={true}    // Drag column headers
  enableColumnFilters={true}       // Column search
  enableGlobalFilter={true}        // Global search
  enablePagination={true}          // Pagination
/>
```

### Permissions

Control actions based on backend permissions:

```typescript
permissions={{
  canCreate: true,   // Shows "New" button
  canUpdate: true,   // Shows "Edit" in actions
  canDelete: false,  // Hides "Delete" in actions
  canExport: true,   // Shows "Export" button
}}
```

---

## 🚀 Result

User sees:
- ✅ Only accessible columns (backend controlled)
- ✅ Only permitted actions (create, edit, delete)
- ✅ Excel-like table experience
- ✅ Fast, type-safe, fully featured

**Perfect for enterprise applications!** 🎉
